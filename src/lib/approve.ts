import "server-only";
import Stripe from "stripe";
import { stripe, APP_TAG, dashBase } from "./stripe";
import { ACTIVATION_EVENT } from "./billing";
import { reviewIssues, stepUpIndexes, type Extraction, type Term } from "./terms";
import { couponMonths } from "./stripe-plan";
import type { ApproveResult, AppliedTerm, CreatedObject, PreviewLine, StripeCall } from "./approve-types";

const cut = (s: string, n = 490) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30) || "unit";
const toMinor = (amount: number) => Math.round(amount * 100);
const toMinorDecimal = (amount: number) => String(Math.round(amount * 100 * 10000) / 10000);
const ts = (d: string | null) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? Math.floor(Date.parse(d + "T00:00:00Z") / 1000) : null);
const money = (amount: number, cur: string) => `${cur.toUpperCase()} ${amount.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;

function addMonths(unixTs: number, months: number): number {
  const d = new Date(unixTs * 1000);
  d.setUTCMonth(d.getUTCMonth() + Math.round(months));
  return Math.floor(d.getTime() / 1000);
}

function recurringFor(cadence: string | null): { interval: "month" | "year"; interval_count?: number } {
  if (cadence === "year") return { interval: "year" };
  if (cadence === "quarter") return { interval: "month", interval_count: 3 };
  return { interval: "month" };
}

async function findOrCreateMeter(eventName: string, displayName: string): Promise<{ id: string; reused: boolean }> {
  const s = stripe();
  for await (const m of s.billing.meters.list({ status: "active", limit: 100 })) {
    if (m.event_name === eventName) return { id: m.id, reused: true };
  }
  const m = await s.billing.meters.create(
    {
      display_name: displayName,
      event_name: eventName,
      default_aggregation: { formula: "sum" },
      customer_mapping: { type: "by_id", event_payload_key: "stripe_customer_id" },
      value_settings: { event_payload_key: "value" },
    },
    { idempotencyKey: `dkp-meter-${eventName}` },
  );
  return { id: m.id, reused: false };
}

export class ApproveError extends Error {}

/**
 * Creates billing in Stripe from REVIEWED terms only. Every create call carries an
 * idempotency key derived from the contract id, so a retry/double-click is a no-op.
 */
export async function approveContract(input: {
  contractId: string;
  filename: string;
  customer: Extraction["customer"];
  terms: Term[];
  activatingCustomerId: string;
}): Promise<ApproveResult> {
  const s = stripe();
  const { contractId, terms } = input;
  const key = (role: string) => `dkp-${contractId}-${role}`;
  const base = await dashBase();
  const short = contractId.slice(0, 8);
  const custName = (input.customer.name || "Unnamed customer").trim();
  const meta = (t?: Term): Record<string, string> => ({
    app: APP_TAG,
    contract_id: contractId,
    simulated: "true",
    ...(t ? { clause_ref: t.clause_ref || "—", term_name: cut(t.name, 100), quote: cut(t.quote) } : {}),
  });

  // Same checks the review screen shows — enforced before anything is created in Stripe.
  const issues = reviewIssues(terms);
  if (issues.length) {
    throw new ApproveError(issues.map((x) => (x.index != null ? `Clause ${terms[x.index].clause_ref || x.index + 1}: ${x.message}` : x.message)).join(" "));
  }

  const priced = terms.filter((t) => ["flat", "usage", "one_time"].includes(t.type));
  const currencies = new Set(priced.map((t) => (t.currency || "usd").toLowerCase()));
  if (currencies.size > 1) throw new ApproveError(`All fees must share one currency (found ${[...currencies].join(", ")}).`);
  const currency = [...currencies][0] || "usd";

  const objects: CreatedObject[] = [];
  const t0 = Date.now();
  const stripeLog: StripeCall[] = [];
  // Stripe marks a response replayed from an idempotency key; surface it so retries are visible.
  const statusOf = (o: unknown): StripeCall["status"] =>
    (o as { lastResponse?: { headers?: Record<string, string> } })?.lastResponse?.headers?.["idempotent-replayed"] === "true" ? "replayed" : "created";
  const call = (c: Omit<StripeCall, "ms">) => stripeLog.push({ ...c, ms: Date.now() - t0 });
  const applied: AppliedTerm[] = [];
  const priceToTerm = new Map<string, Term>();

  // 1. Customer — the end client, synthetic email (shared sandbox rule).
  const customer = await s.customers.create(
    {
      name: `DKP-${custName}`,
      email: `dkp-${slug(custName).replace(/_/g, "-")}-${short}@example.com`,
      address: input.customer.country ? { country: input.customer.country.toUpperCase().slice(0, 2) } : undefined,
      description: `Simulated customer from contract ${input.filename}`,
      metadata: { ...meta(), source_file: cut(input.filename, 200) },
    },
    { idempotencyKey: key("customer") },
  );
  call({ method: "POST", path: "/v1/customers", id: customer.id, what: `Customer ${customer.name}`, idempotency_key: key("customer"), status: statusOf(customer) });
  objects.push({ kind: "customer", id: customer.id, label: customer.name ?? custName, url: `${base}/customers/${customer.id}` });

  // Earliest flat start = subscription start; later flats are step-ups.
  const flats = terms.filter((t) => t.type === "flat" && t.amount);
  const flatStarts = flats.map((t) => ts(t.start_date)).filter((x): x is number => x != null);
  const subStart = flatStarts.length ? Math.min(...flatStarts) : null;

  const steps = stepUpIndexes(terms);
  const items: Stripe.SubscriptionCreateParams.Item[] = [];
  const itemTermIdx: number[] = []; // parallel to items
  const stepPrice = new Map<number, string>(); // term index → step-up price id
  const stepApplied = new Map<number, number>(); // term index → index in applied[]
  const addInvoiceItems: Stripe.SubscriptionCreateParams.AddInvoiceItem[] = [];
  const stepUps: string[] = [];
  const productByClause = new Map<string, string>();

  // 2. Products + prices per priced term.
  for (const [i, t] of terms.entries()) {
    if (!["flat", "usage", "one_time"].includes(t.type) || !t.amount || t.amount <= 0) continue;
    const product = await s.products.create(
      { name: `DKP-${t.name} — ${custName}`, metadata: meta(t) },
      { idempotencyKey: key(`product-${i}`) },
    );
    call({ method: "POST", path: "/v1/products", id: product.id, what: `Product ${product.name}`, clause: t.clause_ref, idempotency_key: key(`product-${i}`), status: statusOf(product) });
    objects.push({ kind: "product", id: product.id, label: product.name, clause_ref: t.clause_ref, url: `${base}/products/${product.id}` });
    if (t.clause_ref) productByClause.set(t.clause_ref, product.id);

    let price: Stripe.Price;
    if (t.type === "flat") {
      price = await s.prices.create(
        { product: product.id, currency, unit_amount: toMinor(t.amount), recurring: recurringFor(t.cadence), nickname: cut(`DKP ${t.name}`, 100), metadata: meta(t) },
        { idempotencyKey: key(`price-${i}`) },
      );
      if (steps.has(i)) {
        stepUps.push(`${t.clause_ref}: ${money(t.amount, currency)}/${t.cadence || "month"} from ${t.start_date} (${price.id})`);
        stepPrice.set(i, price.id);
        stepApplied.set(i, applied.length);
        applied.push({ clause_ref: t.clause_ref, name: t.name, quote: t.quote, how: "Scheduled step-up (metadata)", detail: `Price ${price.id} recorded on the subscription; takes effect ${t.start_date}. (Subscription Schedules: next.)` });
      } else {
        items.push({ price: price.id, metadata: meta(t) });
        itemTermIdx.push(i);
        applied.push({ clause_ref: t.clause_ref, name: t.name, quote: t.quote, how: "Subscription item", detail: `${money(t.amount, currency)} per ${t.cadence || "month"}` });
      }
    } else if (t.type === "usage") {
      const unit = t.unit || "unit";
      const eventName = `dkp_clausebill_${slug(unit)}`;
      const meter = await findOrCreateMeter(eventName, cut(`DKP ClauseBill ${unit}`, 100));
      const meterId = meter.id;
      call({ method: meter.reused ? "GET" : "POST", path: "/v1/billing/meters", id: meterId, what: `Meter ${eventName}`, clause: t.clause_ref, status: meter.reused ? "reused" : "created" });
      objects.push({ kind: "meter", id: meterId, label: `Meter ${eventName}`, clause_ref: t.clause_ref, url: `${base}/meters/${meterId}` });
      price = await s.prices.create(
        { product: product.id, currency, unit_amount_decimal: Stripe.Decimal.from(toMinorDecimal(t.amount)), recurring: { interval: "month", usage_type: "metered", meter: meterId }, nickname: cut(`DKP ${t.name} per ${unit}`, 100), metadata: meta(t) },
        { idempotencyKey: key(`price-${i}`) },
      );
      items.push({ price: price.id, metadata: meta(t) });
      itemTermIdx.push(i);
      applied.push({ clause_ref: t.clause_ref, name: t.name, quote: t.quote, how: "Metered subscription item", detail: `${money(t.amount, currency)} per ${unit}, billed in arrears via meter ${eventName}` });
    } else {
      price = await s.prices.create(
        { product: product.id, currency, unit_amount: toMinor(t.amount), nickname: cut(`DKP ${t.name}`, 100), metadata: meta(t) },
        { idempotencyKey: key(`price-${i}`) },
      );
      addInvoiceItems.push({ price: price.id, metadata: meta(t) });
      applied.push({ clause_ref: t.clause_ref, name: t.name, quote: t.quote, how: "One-time charge on first invoice", detail: money(t.amount, currency) });
    }
    priceToTerm.set(price.id, t);
    call({ method: "POST", path: "/v1/prices", id: price.id, what: `Price ${price.nickname ?? t.name}${price.recurring?.usage_type === "metered" ? " (metered)" : price.recurring ? ` / ${price.recurring.interval}` : " (one-time)"}`, clause: t.clause_ref, idempotency_key: key(`price-${i}`), status: statusOf(price) });
    objects.push({ kind: "price", id: price.id, label: price.nickname ?? t.name, clause_ref: t.clause_ref, url: `${base}/prices/${price.id}` });
  }

  if (items.length === 0) throw new ApproveError("Nothing recurring to bill: add at least one flat or usage term with an amount.");

  // 3. Discounts → coupon only when the period is explicit; else metadata.
  const discounts: Stripe.SubscriptionCreateParams.Discount[] = [];
  const subMeta: Record<string, string> = { ...meta(), source_file: cut(input.filename, 200), customer_name: cut(custName, 200) };
  for (const [i, t] of terms.entries()) {
    {
      const months = couponMonths(t);
      if (months && t.amount) {
        const ref = /section\s+([\w.]+)/i.exec(t.quote)?.[1]?.replace(/\.$/, "");
        const product = ref ? productByClause.get(ref) : undefined;
        const coupon = await s.coupons.create(
          {
            name: cut(`DKP-${t.name}`, 40),
            percent_off: t.amount,
            duration: "repeating",
            duration_in_months: Number(months),
            ...(product ? { applies_to: { products: [product] } } : {}),
            metadata: meta(t),
          },
          { idempotencyKey: key(`coupon-${i}`) },
        );
        discounts.push({ coupon: coupon.id });
        call({ method: "POST", path: "/v1/coupons", id: coupon.id, what: `Coupon ${t.amount}% × ${months} months`, clause: t.clause_ref, idempotency_key: key(`coupon-${i}`), status: statusOf(coupon) });
        objects.push({ kind: "coupon", id: coupon.id, label: `${coupon.name} (${t.amount}% × ${months} mo)`, clause_ref: t.clause_ref, url: `${base}/coupons/${coupon.id}` });
        applied.push({ clause_ref: t.clause_ref, name: t.name, quote: t.quote, how: "Coupon", detail: `${t.amount}% off for ${months} months${product ? ` on clause ${ref}` : ""}` });
        continue;
      }
    }
    if (["discount", "minimum", "term"].includes(t.type)) {
      const detail = [t.amount != null ? `${t.amount}${t.unit ? " " + t.unit : t.currency ? " " + t.currency.toUpperCase() : ""}` : null, t.cadence ? `per ${t.cadence}` : null, t.notes].filter(Boolean).join(" · ");
      subMeta[cut(`clause_${t.clause_ref || i}_${slug(t.name)}`, 40)] = cut(`${t.name}: ${detail}`);
      applied.push({ clause_ref: t.clause_ref, name: t.name, quote: t.quote, how: t.type === "term" && t.unit === "days" ? "Invoice due days + metadata" : "Subscription metadata", detail: detail || t.name });
    }
  }
  stepUps.forEach((v, i) => (subMeta[`step_up_${i + 1}`] = cut(v)));

  // Payment terms (e.g. Net 15) → send_invoice with days_until_due.
  const net = terms.find((t) => t.type === "term" && t.unit === "days" && t.amount && t.amount > 0 && t.amount <= 365);
  const daysUntilDue = net?.amount ? Math.round(net.amount) : 30;

  // Anchor the first full invoice on the contract start date when Stripe allows it (within one period).
  const now = Math.floor(Date.now() / 1000);
  const anchor = subStart && subStart > now + 3600 && subStart < now + 28 * 86400 ? subStart : undefined;

  // 4. One subscription combining everything.
  const sub = await s.subscriptions.create(
    {
      customer: customer.id,
      items,
      add_invoice_items: addInvoiceItems.length ? addInvoiceItems : undefined,
      discounts: discounts.length ? discounts : undefined,
      collection_method: "send_invoice",
      days_until_due: daysUntilDue,
      ...(anchor ? { billing_cycle_anchor: anchor, proration_behavior: "none" as const } : {}),
      description: cut(`DKP ClauseBill — ${input.filename} (simulated)`, 500),
      metadata: subMeta,
    },
    { idempotencyKey: key("subscription") },
  );
  call({ method: "POST", path: "/v1/subscriptions", id: sub.id, what: `Subscription (${items.length} items${discounts.length ? ", coupon" : ""}), send_invoice · ${daysUntilDue}d`, idempotency_key: key("subscription"), status: statusOf(sub) });
  objects.push({ kind: "subscription", id: sub.id, label: `Subscription for DKP-${custName}`, url: `${base}/subscriptions/${sub.id}` });

  // 4b. Price step-ups → Subscription Schedule phases (base flat fee swapped for the step-up price).
  // Best effort: if Stripe rejects the schedule, the step-up stays recorded in subscription metadata.
  const stepList = [...stepPrice.entries()]
    .map(([i, priceId]) => ({ i, priceId, at: ts(terms[i].start_date)!, t: terms[i] }))
    .sort((a, b) => a.at - b.at);
  const baseFlatPos = itemTermIdx.flatMap((ti, pos) => (terms[ti].type === "flat" ? [pos] : []));
  if (stepList.length && baseFlatPos.length === 1) {
    try {
      const termMonths = terms.find((t) => t.type === "term" && t.unit === "months" && t.amount)?.amount ?? null;
      const startTs = subStart ?? now;
      const termEnd = termMonths ? addMonths(startTs, termMonths) : addMonths(stepList[stepList.length - 1].at, 12);
      const sched = await s.subscriptionSchedules.create({ from_subscription: sub.id }, { idempotencyKey: key("schedule") });
      const basePrice = items[baseFlatPos[0]].price as string;
      const phaseItems = (swapTo?: { priceId: string; t: Term }) =>
        items.map((it) =>
          swapTo && it.price === basePrice ? { price: swapTo.priceId, metadata: meta(swapTo.t) } : { price: it.price as string, metadata: it.metadata as Record<string, string> },
        );
      const phases: Stripe.SubscriptionScheduleUpdateParams.Phase[] = [
        {
          start_date: sched.phases[0].start_date,
          end_date: stepList[0].at,
          items: phaseItems(),
          discounts: discounts.length ? discounts : undefined,
          metadata: { phase: "initial", clause_ref: terms[itemTermIdx[baseFlatPos[0]]].clause_ref || "—" },
        },
        ...stepList.map((st, k) => ({
          end_date: k + 1 < stepList.length ? stepList[k + 1].at : Math.max(termEnd, st.at + 86400 * 28),
          items: phaseItems({ priceId: st.priceId, t: st.t }),
          metadata: { phase: `step_up_${k + 1}`, clause_ref: st.t.clause_ref || "—", contract_id: contractId },
        })),
      ];
      const updated = await s.subscriptionSchedules.update(
        sched.id,
        { end_behavior: "release", proration_behavior: "none", phases, metadata: meta() },
        { idempotencyKey: key("schedule-update") },
      );
      call({ method: "POST", path: "/v1/subscription_schedules", id: sched.id, what: "Schedule from_subscription", idempotency_key: key("schedule"), status: statusOf(sched) });
      call({ method: "POST", path: `/v1/subscription_schedules/${updated.id}`, id: updated.id, what: `Phases set: ${phases.length} (step-up ${stepList.map((x) => x.t.clause_ref).join(", ")})`, clause: stepList.map((x) => x.t.clause_ref).join(", "), idempotency_key: key("schedule-update"), status: statusOf(updated) });
      objects.push({ kind: "schedule", id: updated.id, label: `Subscription Schedule (${phases.length} phases)`, url: `${base}/subscription_schedules/${updated.id}` });
      for (const st of stepList) {
        const ai = stepApplied.get(st.i);
        if (ai != null) applied[ai] = { ...applied[ai], how: "Subscription Schedule phase", detail: `${money(st.t.amount!, currency)}/${st.t.cadence || "month"} replaces the base fee from ${st.t.start_date} (schedule ${updated.id})` };
      }
    } catch (err) {
      console.error("schedule failed, step-up kept in metadata:", err instanceof Error ? err.message : "unknown");
    }
  }

  // 5. Bill our own user: one contract_activated event, deduped by contract id.
  let meterEvent: ApproveResult["meter_event"] = { ok: true, identifier: contractId };
  try {
    await s.billing.meterEvents.create(
      { event_name: ACTIVATION_EVENT, identifier: contractId, payload: { stripe_customer_id: input.activatingCustomerId, value: "1" } },
      { idempotencyKey: key("meter-event") },
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    // A duplicate identifier means it was already recorded — that's success.
    meterEvent = /identifier|duplicate|already/i.test(msg) ? { ok: true, identifier: contractId } : { ok: false, identifier: contractId, error: cut(msg, 200) };
  }
  call({ method: "POST", path: "/v1/billing/meter_events", id: null, what: `contract_activated · value 1 → ${input.activatingCustomerId}`, idempotency_key: key("meter-event"), status: meterEvent.ok ? "created" : "failed" });

  // 6. Upcoming invoice preview, each line joined to its clause.
  let invoicePreview: ApproveResult["invoice_preview"] = null;
  try {
    const inv = await s.invoices.createPreview({ subscription: sub.id });
    const lines: PreviewLine[] = inv.lines.data.map((l) => {
      const p = l.pricing?.price_details?.price;
      const priceId = typeof p === "string" ? p : p?.id;
      const t = priceId ? priceToTerm.get(priceId) : undefined;
      return {
        description: l.description ?? t?.name ?? "Line item",
        amount: l.amount,
        currency: l.currency,
        quantity: l.quantity,
        clause_ref: t?.clause_ref ?? null,
        term_name: t?.name ?? null,
        quote: t?.quote ?? null,
      };
    });
    const totalDiscount = (inv.total_discount_amounts ?? []).reduce((a, d) => a + d.amount, 0);
    call({ method: "POST", path: "/v1/invoices/create_preview", id: null, what: `Upcoming invoice: ${inv.lines.data.length} lines · total ${(inv.total / 100).toFixed(2)} ${inv.currency}`, status: "created" });
    invoicePreview = {
      currency: inv.currency,
      subtotal: inv.subtotal,
      total: inv.total,
      total_discount: totalDiscount,
      period_start: inv.period_start ?? null,
      period_end: inv.period_end ?? null,
      lines,
    };
  } catch (err) {
    call({ method: "POST", path: "/v1/invoices/create_preview", id: null, what: "Invoice preview failed", status: "failed" });
    console.error("invoice preview failed:", err instanceof Error ? err.message : "unknown");
  }

  return {
    contract_id: contractId,
    filename: input.filename,
    simulated: true,
    customer: { id: customer.id, name: customer.name ?? custName, email: customer.email ?? "", url: `${base}/customers/${customer.id}` },
    subscription: { id: sub.id, url: `${base}/subscriptions/${sub.id}`, status: sub.status },
    objects,
    applied,
    invoice_preview: invoicePreview,
    meter_event: meterEvent,
    stripe_log: stripeLog,
    created_at: new Date().toISOString(),
  };
}
