import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { ExtractionSchema, type Extraction } from "./terms";

const MODEL = "claude-opus-5-5";

const SYSTEM = `You extract billing terms from signed B2B contracts for a billing system. A human reviews every term you return before anything is billed.

Extract every commercial/billing term from this contract: recurring platform/subscription fees, usage/overage rates, one-time fees, discounts, minimum commitments, price step-ups, term length, and payment terms.

For each term return:
- name: short label, e.g. "Platform fee", "Document overage", "First-year discount"
- clause_ref: the contract's own clause number exactly as written (e.g. "4.1", "B.2"); if none, the nearest heading
- quote: the single verbatim sentence the term comes from, copied character-for-character from the contract (no paraphrase, no ellipses)
- type: flat (recurring fixed fee) | usage (per-unit rate) | one_time | discount | minimum | term (term length, payment terms, other non-priced terms)
- amount: number in major units (2000 for $2,000; 0.05 for 5 cents). For a percentage discount, the percent (15) with unit "percent". For term length, the number of months with unit "months". For payment terms, the number of days with unit "days". Null if not stated.
- currency: ISO 4217 lowercase (e.g. "usd", "gbp") or null
- unit: for usage, the billed unit (e.g. "document", "appointment"); see amount for other cases; else null
- cadence: "month", "quarter", "year", "one_time", or null
- start_date: YYYY-MM-DD when the term starts applying (e.g. a step-up starting in month 13 of a term starting 2027-01-01 starts 2028-01-01), else null
- notes: anything a reviewer needs that doesn't fit the fields (included allowances, billed in advance/arrears, which fee a discount applies to, end of discount period); else null
- confidence: "low" if the text is ambiguous, hard to read, or you had to infer anything; otherwise "high"

Also return the customer (the party being billed — not the provider): legal name, billing email if stated, and country as ISO 3166-1 alpha-2.

Special cases:
- A fixed quantity at a unit price (e.g. "25 seats at £45 per seat per month", "4 locations at €150 each") is ONE flat term with amount = quantity × unit price; put the quantity and unit price in notes.
- Never return the same fee twice. If one rate is described in two ways (e.g. a drawdown rate that also applies to overage), return it once and explain in notes.
- Percentage-based fees (a % of revenue, GMV or transaction value) are not per-unit prices: return them with unit "percent of …", amount = the percentage, and confidence "low".
- Tiered rates: return one usage term per tier, name each tier with its range, and set confidence "low".

Rules: extract only what is stated; never invent amounts; if unsure set confidence "low". Prefer the operative clause over summary tables for quotes and clause refs. If the document is not a contract or has no billing terms, return an empty terms array.`;

let client: Anthropic | null = null;
function anthropic() {
  return (client ??= new Anthropic({ timeout: 110_000, maxRetries: 1 }));
}

export type ExtractInput = { kind: "text"; text: string } | { kind: "pdf"; base64: string };

/** One Claude call. Throws on API failure; returns null if the output fails validation. */
export async function extractTerms(input: ExtractInput): Promise<Extraction | null> {
  const content: Anthropic.Beta.BetaContentBlockParam[] =
    input.kind === "text"
      ? [{ type: "text", text: `<contract>\n${input.text}\n</contract>\n\nExtract the billing terms.` }]
      : [
          {
            type: "document",
            source: { type: "base64", media_type: "application/pdf", data: input.base64 },
          },
          {
            type: "text",
            text: "This contract may be a scanned image. Read it carefully and extract the billing terms. Quote exactly what you can read; mark anything hard to read as low confidence.",
          },
        ];

  const res = await anthropic().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(ExtractionSchema) },
    system: SYSTEM,
    messages: [{ role: "user", content }],
  });

  if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") return null;
  // Belt and braces: re-validate whatever came back.
  const checked = ExtractionSchema.safeParse(res.parsed_output);
  return checked.success ? checked.data : null;
}

// Compare with ALL whitespace removed: PDF text layers often drop or double the spaces between a clause
// number and its text ("4.1Seller…"), which would otherwise fail a correct quote.
const norm = (s: string) =>
  s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, "").toLowerCase();

/** Text path only: a quote we can't find verbatim in the contract is downgraded to low confidence. */
export function verifyQuotes(ex: Extraction, text: string): Extraction {
  const hay = norm(text);
  return {
    ...ex,
    terms: ex.terms.map((t) =>
      t.quote && hay.includes(norm(t.quote))
        ? t
        : { ...t, confidence: "low", notes: [t.notes, "Quote not found verbatim in contract text."].filter(Boolean).join(" ") },
    ),
  };
}
