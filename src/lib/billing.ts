import "server-only";
import { stripe, APP_TAG } from "./stripe";

export const ACTIVATION_EVENT = "contract_activated";
const PRODUCT_NAME = "DKP ClauseBill — Contract activation";
const PRICE_LOOKUP_KEY = "dkp_clausebill_contract_activation_v1";

export type OurBilling = { productId: string; meterId: string; priceId: string };

let cached: OurBilling | null = null;
let inflight: Promise<OurBilling> | null = null;

/** Idempotent: find-by-name/lookup-key, else create. Safe to call on every request. */
export function ensureOurBilling(): Promise<OurBilling> {
  if (cached) return Promise.resolve(cached);
  if (!inflight) {
    inflight = doEnsure()
      .then((b) => (cached = b))
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

async function doEnsure(): Promise<OurBilling> {
  const s = stripe();

  // Fast path: price already exists (lookup keys are unique per account).
  const existing = await s.prices.list({ lookup_keys: [PRICE_LOOKUP_KEY], active: true, limit: 1 });
  const p = existing.data[0];
  if (p && p.recurring?.meter) {
    return {
      productId: typeof p.product === "string" ? p.product : p.product.id,
      meterId: p.recurring.meter,
      priceId: p.id,
    };
  }

  // 1. Meter (event names are unique among active meters).
  let meterId: string | undefined;
  for await (const m of s.billing.meters.list({ status: "active", limit: 100 })) {
    if (m.event_name === ACTIVATION_EVENT) {
      meterId = m.id;
      break;
    }
  }
  if (!meterId) {
    const m = await s.billing.meters.create({
      display_name: "DKP ClauseBill contract activations",
      event_name: ACTIVATION_EVENT,
      default_aggregation: { formula: "sum" },
      customer_mapping: { type: "by_id", event_payload_key: "stripe_customer_id" },
      value_settings: { event_payload_key: "value" },
    });
    meterId = m.id;
  }

  // 2. Product.
  let productId: string | undefined;
  for await (const prod of s.products.list({ active: true, limit: 100 })) {
    if (prod.name === PRODUCT_NAME) {
      productId = prod.id;
      break;
    }
  }
  if (!productId) {
    const prod = await s.products.create(
      { name: PRODUCT_NAME, metadata: { app: APP_TAG } },
      { idempotencyKey: "dkp-clausebill-product-v1" },
    );
    productId = prod.id;
  }

  // 3. Metered price $29 per activation, billed monthly.
  const price = await s.prices.create(
    {
      product: productId,
      currency: "usd",
      unit_amount: 2900,
      recurring: { interval: "month", usage_type: "metered", meter: meterId },
      lookup_key: PRICE_LOOKUP_KEY,
      nickname: "DKP $29 per contract activated",
      metadata: { app: APP_TAG },
    },
    { idempotencyKey: `dkp-clausebill-price-v1-${meterId}` },
  );

  return { productId, meterId, priceId: price.id };
}
