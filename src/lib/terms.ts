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
