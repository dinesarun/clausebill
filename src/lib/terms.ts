// Shared (client + server) contract-term schema. Validated server-side with zod.
import { z } from "zod";

export const TERM_TYPES = ["flat", "usage", "one_time", "discount", "minimum", "term"] as const;
export type TermType = (typeof TERM_TYPES)[number];

export const TermSchema = z.object({
  name: z.string(),
  clause_ref: z.string(),
  quote: z.string(),
  type: z.enum(TERM_TYPES),
  amount: z.number().nullable(),
  currency: z.string().nullable(),
  unit: z.string().nullable(),
  cadence: z.string().nullable(),
  start_date: z.string().nullable(),
  notes: z.string().nullable(),
  confidence: z.enum(["high", "low"]),
});
export type Term = z.infer<typeof TermSchema>;

export const ExtractionSchema = z.object({
  customer: z.object({
    name: z.string().nullable(),
    email: z.string().nullable(),
    country: z.string().nullable(),
  }),
  terms: z.array(TermSchema),
});
export type Extraction = z.infer<typeof ExtractionSchema>;

/** What /api/extract returns. status "manual" => UI shows the manual-entry form. */
export type ExtractResult = {
  id: string;
  filename: string;
  path: "text" | "vision" | "none";
  status: "ok" | "manual";
  message?: string;
  customer: Extraction["customer"];
  terms: Term[];
  elapsed_ms: number;
  text_chars?: number;
  text_error?: string | null;
};

export function blankTerm(): Term {
  return {
    name: "",
    clause_ref: "",
    quote: "",
    type: "flat",
    amount: null,
    currency: "usd",
    unit: null,
    cadence: "month",
    start_date: null,
    notes: null,
    confidence: "low",
  };
}

// ---------- Review checks (shared: browser shows them, server enforces them) ----------

export type ReviewIssue = { index: number | null; message: string };

const PRICED_TYPES = new Set(["flat", "usage", "one_time"]);
const isPercentUnit = (u: string | null) => !!u && /percent|%|\bpct\b/i.test(u);
const dateTs = (d: string | null) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? Date.parse(d + "T00:00:00Z") : null);
const ref = (t: Term) => (t.clause_ref ? `clause ${t.clause_ref}` : `"${t.name || "this term"}"`);

/** Flat terms that start after the earliest flat start are step-ups (recorded in metadata, not billed now). */
export function stepUpIndexes(terms: Term[]): Set<number> {
  const starts = terms.map((t) => (t.type === "flat" && t.amount ? dateTs(t.start_date) : null));
  const valid = starts.filter((x): x is number => x != null);
  const min = valid.length ? Math.min(...valid) : null;
  return new Set(starts.flatMap((s, i) => (min != null && s != null && s > min ? [i] : [])));
}

/** Problems that would make Stripe bill the wrong thing (or reject it). Empty = OK to approve. */
export function reviewIssues(terms: Term[]): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  const priced = terms.map((t, i) => ({ t, i })).filter(({ t }) => PRICED_TYPES.has(t.type) && t.amount != null && t.amount > 0);

  // 1. Percentages can't be a per-unit Stripe price.
  for (const { t, i } of priced) {
    if (isPercentUnit(t.unit) || /\bpercent\b|%/i.test(t.name)) {
      const asMoney = t.currency ? `${t.currency.toUpperCase()} ${t.amount} per unit` : `${t.amount} currency units`;
      issues.push({ index: i, message: `Percentage fee (${t.amount}%) — Stripe prices are per unit, so this would bill ${asMoney}, not a percentage. Remove it, or replace it with a per-unit amount.` });
    }
  }

  // 2. Same fee twice → billed twice.
  const seen = new Map<string, Term>();
  for (const { t, i } of priced) {
    // Cadence only distinguishes flat fees; a usage rate is the same fee whatever cadence the AI wrote.
    const k = [t.type, t.amount, (t.currency || "").toLowerCase(), (t.unit || "").toLowerCase(), t.type === "flat" ? t.cadence || "" : ""].join("|");
    const first = seen.get(k);
    if (first) issues.push({ index: i, message: `Same fee as ${ref(first)} — remove one so it isn't billed twice.` });
    else seen.set(k, t);
  }

  // 3. One currency per subscription.
  const curCount = new Map<string, number>();
  for (const { t } of priced) curCount.set((t.currency || "usd").toLowerCase(), (curCount.get((t.currency || "usd").toLowerCase()) ?? 0) + 1);
  if (curCount.size > 1) {
    const main = [...curCount.entries()].sort((a, b) => b[1] - a[1])[0][0];
    for (const { t, i } of priced) {
      if ((t.currency || "usd").toLowerCase() !== main) issues.push({ index: i, message: `Currency ${(t.currency || "").toUpperCase()} differs from the other fees (${main.toUpperCase()}). Stripe needs one currency per subscription.` });
    }
  }

  // (Mixed intervals are fine: Stripe accepts e.g. a yearly fee + monthly metered usage on one subscription.)
  const steps = stepUpIndexes(terms);
  const recurring = priced.filter(({ t, i }) => (t.type === "flat" && !steps.has(i)) || t.type === "usage");

  // 5. Something recurring to bill.
  if (recurring.length === 0) issues.push({ index: null, message: "Nothing recurring to bill: add at least one flat or usage fee with an amount." });
  return issues;
}

/** The payment-terms term (e.g. Net 15) — not any other "N days" term such as a notice period. */
export function paymentTerm(terms: Term[]): Term | undefined {
  const days = terms.filter((t) => t.type === "term" && t.unit === "days" && t.amount != null && t.amount > 0 && t.amount <= 365);
  return days.find((t) => /payment|payable|net\s*\d|invoice|due/i.test(`${t.name} ${t.quote}`) && !/notice|terminat|cancel/i.test(t.name));
}
