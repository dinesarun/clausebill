// Fictional sample contracts served from /public/samples so mentors can self-serve.
export type Sample = { file: string; title: string; kind: "Text PDF" | "Scanned"; shows: string; expect: string };

export const SAMPLES: Sample[] = [
  { file: "brightstack-order-form.pdf", title: "Brightstack — SaaS order form", kind: "Text PDF", shows: "The full demo: flat fee, usage overage, 15% first-year discount, year-2 step-up, Net 15.", expect: "6 terms, all quotes verified. Approve → coupon + 2-phase Subscription Schedule; invoice preview $1,700." },
  { file: "medflow-scanned-schedule.pdf", title: "MedFlow — scanned fee schedule", kind: "Scanned", shows: "No text layer at all — read by AI vision.", expect: "One-time setup fee, per-appointment usage, minimum, conditional discount (amber)." },
  { file: "northwind-three-year-step-pricing.pdf", title: "Northwind Robotics — 3-year step pricing", kind: "Text PDF", shows: "Price rises in year 2 and year 3.", expect: "Approve → Subscription Schedule with 3 phases ($3,000 → $3,300 → $3,600)." },
  { file: "ironclad-conflicting-summary.pdf", title: "Ironclad Payroll — contradicting summary table", kind: "Text PDF", shows: "The summary table says $1,900; clause 5.1 says $1,950.", expect: "Takes $1,950 from the operative clause and flags it amber for a human." },
  { file: "bazaarly-revenue-share.pdf", title: "Bazaarly — % of revenue fees", kind: "Text PDF", shows: "2.5% of GMV and 2.9% + $0.30 per transaction.", expect: "Percentage fees turn red and block Approve — Stripe prices are per unit, so we refuse to guess." },
  { file: "brightline-sms-mms.pdf", title: "Brightline — SMS + MMS messaging", kind: "Text PDF", shows: "Two different usage rates plus a platform fee.", expect: "Approve → two metered prices on two meters (sub-cent $0.0075 rate)." },
  { file: "willowbrook-two-page-scan.pdf", title: "Willowbrook Vet — two-page scan", kind: "Scanned", shows: "Fees are on page 2 of a stamped scan; amounts in GBP.", expect: "Vision path across both pages; subscription, SMS usage, one-time migration fee." },
  { file: "mutual-nda-no-billing.pdf", title: "Mutual NDA — no billing terms", kind: "Text PDF", shows: "Not a billing contract.", expect: "Goes to the manual-entry form instead of an error." },
];
