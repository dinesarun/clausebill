// Shared result shape for /api/approve and the /done page.
export type CreatedObject = {
  kind: "customer" | "product" | "price" | "meter" | "coupon" | "subscription" | "schedule";
  id: string;
  label: string;
  clause_ref?: string;
  url: string;
};

export type AppliedTerm = {
  clause_ref: string;
  name: string;
  quote: string;
  how: string; // e.g. "Subscription item", "Coupon", "Metadata only"
  detail: string;
};

export type PreviewLine = {
  description: string;
  amount: number; // minor units
  currency: string;
  quantity: number | null;
  clause_ref: string | null;
  term_name: string | null;
  quote: string | null;
};

export type StripeCall = {
  method: "POST" | "GET";
  path: string;
  id: string | null;
  what: string;
  clause?: string;
  idempotency_key?: string;
  status: "created" | "reused" | "replayed" | "failed";
  ms: number; // since approve started
};

export type ApproveResult = {
  contract_id: string;
  filename: string;
  simulated: boolean;
  customer: { id: string; name: string; email: string; url: string };
  subscription: { id: string; url: string; status: string };
  objects: CreatedObject[];
  applied: AppliedTerm[];
  invoice_preview: {
    currency: string;
    subtotal: number;
    total: number;
    total_discount: number;
    period_start: number | null;
    period_end: number | null;
    lines: PreviewLine[];
  } | null;
  meter_event: { ok: boolean; identifier: string; error?: string };
  stripe_log?: StripeCall[];
  created_at: string;
};
