import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { stripe, baseUrl, APP_TAG } from "@/lib/stripe";
import { ensureOurBilling } from "@/lib/billing";

export async function POST() {
  try {
    const { priceId } = await ensureOurBilling();
    const s = stripe();
    const tag = randomUUID().slice(0, 8);
    // Pre-create the customer so it carries the DKP- prefix and a synthetic email.
    const customer = await s.customers.create(
      {
        name: `DKP-ClauseBill subscriber ${tag} (simulated)`,
        email: `dkp-subscriber-${tag}@example.com`,
        metadata: { app: APP_TAG },
      },
      { idempotencyKey: `dkp-signup-customer-${tag}` },
    );
    const session = await s.checkout.sessions.create(
      {
        mode: "subscription",
        customer: customer.id,
        line_items: [{ price: priceId }],
        success_url: `${baseUrl()}/api/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl()}/?canceled=1`,
        metadata: { app: APP_TAG },
        subscription_data: { metadata: { app: APP_TAG } },
      },
      { idempotencyKey: `dkp-signup-session-${tag}` },
    );
    return NextResponse.redirect(session.url!, 303);
  } catch (err) {
    console.error("checkout failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.redirect(`${baseUrl()}/?error=checkout`, 303);
  }
}
