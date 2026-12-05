import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import Stripe from "stripe";
import { getActiveCustomerId } from "@/lib/session";
import { approveContract, ApproveError } from "@/lib/approve";
import { ExtractionSchema, TermSchema } from "@/lib/terms";

export const maxDuration = 60;

const Body = z.object({
  id: z.uuid(),
  filename: z.string().max(300),
  customer: ExtractionSchema.shape.customer,
  terms: z.array(TermSchema).min(1).max(40),
});

export async function POST(req: NextRequest) {
  const activatingCustomerId = await getActiveCustomerId();
  if (!activatingCustomerId) return NextResponse.json({ error: "Your session expired — sign up again." }, { status: 401 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Some reviewed terms are invalid. Check the fields and try again." }, { status: 400 });
  const b = parsed.data;

  try {
    const result = await approveContract({
      contractId: b.id,
      filename: b.filename,
      customer: b.customer,
      terms: b.terms,
      activatingCustomerId,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ApproveError) return NextResponse.json({ error: err.message }, { status: 400 });
    if (err instanceof Stripe.errors.StripeIdempotencyError) {
      return NextResponse.json(
        { error: "This contract was already approved with different values. Upload it again to approve a new version." },
        { status: 409 },
      );
    }
    if (err instanceof Stripe.errors.StripeInvalidRequestError) {
      // Show Stripe's own reason (it's about the reviewed terms, never secrets).
      return NextResponse.json({ error: `Stripe rejected this billing setup: ${err.message}` }, { status: 400 });
    }
    console.error("approve failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Stripe couldn't create the billing. Please try again." }, { status: 502 });
  }
}
