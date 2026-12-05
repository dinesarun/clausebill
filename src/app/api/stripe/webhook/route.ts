import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, APP_TAG } from "@/lib/stripe";
import { ACTIVE_FLAG } from "@/lib/session";

// Processed event ids (per instance). Stripe metadata below is the durable dedupe.
const g = globalThis as unknown as { __cbProcessedEvents?: Set<string> };
const processed = (g.__cbProcessedEvents ??= new Set<string>());

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !sig) return NextResponse.json({ error: "not configured" }, { status: 400 });

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(raw, sig, secret);
  } catch {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }

  if (processed.has(event.id)) return NextResponse.json({ received: true, duplicate: true });

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const customerId =
        typeof session.customer === "string" ? session.customer : session.customer?.id;
      // Shared sandbox: ignore other teams' checkouts.
      if (session.metadata?.app === APP_TAG && customerId) {
        const c = await stripe().customers.retrieve(customerId);
        const already = !c.deleted && c.metadata?.clausebill_activation_event === event.id;
        if (!already) {
          await stripe().customers.update(customerId, {
            metadata: {
              [ACTIVE_FLAG]: "true",
              clausebill_activation_event: event.id,
              clausebill_subscription:
                (typeof session.subscription === "string"
                  ? session.subscription
                  : session.subscription?.id) ?? "",
            },
          });
        }
      }
    }
    processed.add(event.id);
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("webhook handling failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "handler failed" }, { status: 500 }); // Stripe retries
  }
}
