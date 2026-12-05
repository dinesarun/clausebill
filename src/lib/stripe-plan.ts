// Shared (browser + server): what Stripe will receive for a set of reviewed terms.
import { paymentTerm, reviewIssues, stepUpIndexes, type Extraction, type Term } from "./terms";

export type PlanLine = {
  method: "POST" | "GET";
  path: string; // e.g. /v1/prices
  what: string; // human summary in Stripe terms
  detail?: string; // key params
  clause?: string;
  tone?: "normal" | "muted" | "blocked";
};

/** "For the first twelve (12) months…" → 12. Coupon only when the discount period is explicit. */
export function couponMonths(t: Term): number | null {
  if (t.type !== "discount" || !t.amount || t.amount <= 0 || t.amount >= 100) return null;
  if (!(t.unit === "percent" || !t.currency)) return null;
  const m = /first\s+(?:\w+\s+)?\(?(\d+)\)?\s+months/i.exec(t.quote)?.[1];
  return m ? Number(m) : null;
}

const money = (amount: number, cur: string) => `${cur.toUpperCase()} ${amount.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;
const minor = (amount: number) => Math.round(amount * 100 * 10000) / 10000;
const interval = (c: string | null) => (c === "year" ? "year" : c === "quarter" ? "month ×3" : "month");

export function stripePlan(terms: Term[], customer: Extraction["customer"]): PlanLine[] {
  const L: PlanLine[] = [];
  const issues = reviewIssues(terms);
  const blocked = new Set(issues.flatMap((x) => (x.index != null ? [x.index] : [])));
  const steps = stepUpIndexes(terms);
  const cur = (terms.find((t) => ["flat", "usage", "one_time"].includes(t.type) && t.currency)?.currency || "usd").toLowerCase();

  L.push({ method: "POST", path: "/v1/customers", what: `Customer "DKP-${customer.name || "—"}"`, detail: `address.country=${customer.country || "—"} · email=…@example.com · metadata.contract_id` });

  const meters = new Set<string>();
  terms.forEach((t, i) => {
    if (!["flat", "usage", "one_time"].includes(t.type) || !t.amount || t.amount <= 0) return;
    const tone = blocked.has(i) ? "blocked" : "normal";
    L.push({ method: "POST", path: "/v1/products", what: `Product "DKP-${t.name}"`, detail: "metadata.clause_ref + quote", clause: t.clause_ref, tone });
    if (t.type === "usage") {
      const ev = `dkp_clausebill_${(t.unit || "unit").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
      if (!meters.has(ev)) {
        meters.add(ev);
        L.push({ method: "POST", path: "/v1/billing/meters", what: `Meter ${ev}`, detail: "sum · reused if it exists", clause: t.clause_ref, tone });
      }
      L.push({ method: "POST", path: "/v1/prices", what: `Metered price ${money(t.amount, cur)} per ${t.unit || "unit"}`, detail: `unit_amount_decimal=${minor(t.amount)} · usage_type=metered · interval=month`, clause: t.clause_ref, tone });
    } else if (t.type === "one_time") {
      L.push({ method: "POST", path: "/v1/prices", what: `One-time price ${money(t.amount, cur)}`, detail: `unit_amount=${minor(t.amount)} → add_invoice_items on the first invoice`, clause: t.clause_ref, tone });
    } else {
      L.push({ method: "POST", path: "/v1/prices", what: `Recurring price ${money(t.amount, cur)} / ${interval(t.cadence)}`, detail: `unit_amount=${minor(t.amount)}${steps.has(i) ? ` · step-up from ${t.start_date} → schedule phase` : ""}`, clause: t.clause_ref, tone });
    }
  });

  terms.forEach((t) => {
    const m = couponMonths(t);
    if (m) L.push({ method: "POST", path: "/v1/coupons", what: `Coupon ${t.amount}% off`, detail: `duration=repeating · duration_in_months=${m} · applies_to the fee it names`, clause: t.clause_ref });
  });

  const net = paymentTerm(terms);
  const metaTerms = terms.filter((t) => ["minimum", "term"].includes(t.type) || (t.type === "discount" && !couponMonths(t)));
  L.push({
    method: "POST",
    path: "/v1/subscriptions",
    what: "Subscription combining the recurring prices",
    detail: `collection_method=send_invoice · days_until_due=${net?.amount ? Math.round(net.amount) : 30}${metaTerms.length ? ` · metadata: ${metaTerms.map((t) => t.clause_ref || t.name).join(", ")}` : ""}`,
  });
  if (steps.size) {
    L.push({ method: "POST", path: "/v1/subscription_schedules", what: "Schedule from_subscription", detail: "wraps the subscription so future prices can be scheduled" });
    L.push({ method: "POST", path: "/v1/subscription_schedules/:id", what: `Set ${steps.size + 1} phases`, detail: "later phases swap in the step-up price · end_behavior=release", clause: [...steps].map((i) => terms[i].clause_ref).join(", ") });
  }
  L.push({ method: "POST", path: "/v1/invoices/create_preview", what: "Upcoming invoice preview", detail: "each line joined back to its clause", tone: "muted" });
  L.push({ method: "POST", path: "/v1/billing/meter_events", what: "contract_activated · value 1", detail: "on YOUR customer → $29 · identifier = contract id", tone: "muted" });
  return L;
}

// ---------- Business-language summary (for the Stripe panel) ----------

export type BizRow = { label: string; value: string; clause?: string; state: "todo" | "warn" };
export type BizPlan = { rows: BizRow[]; firstInvoice: string | null; startsOn: string | null };

const fmtMoney = (amount: number, cur: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: (cur || "usd").toUpperCase(), maximumFractionDigits: amount < 1 ? 4 : 2 }).format(amount);
const fmtDate = (d: string | null) => {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  return new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};
const per = (c: string | null) => (c === "year" ? "year" : c === "quarter" ? "quarter" : "month");

export function businessPlan(terms: Term[], customer: Extraction["customer"]): BizPlan {
  const rows: BizRow[] = [];
  const issues = reviewIssues(terms);
  const blocked = new Set(issues.flatMap((x) => (x.index != null ? [x.index] : [])));
  const steps = stepUpIndexes(terms);
  const cur = (terms.find((t) => ["flat", "usage", "one_time"].includes(t.type) && t.currency)?.currency || "usd").toLowerCase();

  rows.push({ label: "Customer", value: `${customer.name || "—"}${customer.country ? ` (${customer.country})` : ""}`, state: "todo" });

  let firstFlat = 0;
  let startsOn: string | null = null;
  terms.forEach((t, i) => {
    if (!["flat", "usage", "one_time"].includes(t.type) || !t.amount || t.amount <= 0) return;
    if (blocked.has(i)) {
      rows.push({ label: "Won't send", value: `${t.name} — needs a fix first`, clause: t.clause_ref, state: "warn" });
      return;
    }
    if (t.type === "flat" && steps.has(i)) {
      rows.push({ label: "Price rise", value: `${fmtMoney(t.amount, cur)}/${per(t.cadence)} from ${fmtDate(t.start_date) ?? t.start_date} — scheduled automatically`, clause: t.clause_ref, state: "todo" });
    } else if (t.type === "flat") {
      firstFlat += t.amount;
      startsOn = startsOn ?? fmtDate(t.start_date);
      rows.push({ label: "Charge", value: `${fmtMoney(t.amount, cur)} per ${per(t.cadence)} — ${t.name}`, clause: t.clause_ref, state: "todo" });
    } else if (t.type === "usage") {
      rows.push({ label: "Usage charge", value: `${fmtMoney(t.amount, cur)} per ${t.unit || "unit"}, billed on actual usage`, clause: t.clause_ref, state: "todo" });
    } else {
      rows.push({ label: "One-off charge", value: `${fmtMoney(t.amount, cur)} on the first invoice — ${t.name}`, clause: t.clause_ref, state: "todo" });
    }
  });

  let discountPct = 0;
  terms.forEach((t) => {
    const m = couponMonths(t);
    if (m) {
      discountPct = t.amount ?? 0;
      rows.push({ label: "Discount", value: `${t.amount}% off for the first ${m} months`, clause: t.clause_ref, state: "todo" });
    } else if (t.type === "discount" && t.amount) {
      rows.push({ label: "Noted, not applied", value: `${t.name} — conditional, kept as a note for your team`, clause: t.clause_ref, state: "todo" });
    }
  });

  const net = paymentTerm(terms);
  rows.push({ label: "Invoicing", value: `Invoice emailed, due in ${net?.amount ? Math.round(net.amount) : 30} days`, clause: net?.clause_ref, state: "todo" });
  const minimum = terms.find((t) => t.type === "minimum" && t.amount);
  if (minimum) rows.push({ label: "Noted, not applied", value: `Minimum ${fmtMoney(minimum.amount!, cur)}/${per(minimum.cadence)} — kept as a note`, clause: minimum.clause_ref, state: "todo" });
  for (const x of issues.filter((x) => x.index == null)) rows.push({ label: "Won't send", value: x.message, state: "warn" });

  const firstInvoice = firstFlat > 0 ? fmtMoney(firstFlat * (1 - discountPct / 100), cur) : null;
  return { rows, firstInvoice, startsOn };
}
