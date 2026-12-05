# ClauseBill

**Your contract already knows how to bill. Stripe just can't read it — until now.**

Upload a signed B2B contract PDF → AI extracts the commercial terms → you review each term beside the exact
contract sentence it came from → on Approve, ClauseBill creates the billing in Stripe (customer, products,
prices, meters, subscription) and shows the upcoming-invoice preview, where every line cites its clause.

Trust rule everywhere: **AI proposes, human approves, Stripe records.**

Live demo: https://clausebill.vercel.app · [Sample result (no sign-up)](https://clausebill.vercel.app/done/sample) · [Sample contracts to try](https://clausebill.vercel.app/samples)

**Mentors/judges:** sign up with Stripe test card `4242 4242 4242 4242` (nothing is charged), then click **Try it** on any sample contract on the Upload page.

> Hackathon build running in a Stripe **test** sandbox. All customers, contracts and charges are simulated.

## How it works

1. **Sign up** — Stripe Checkout (subscription to a $29-per-activation metered price). Access is granted by the
   `checkout.session.completed` **webhook**, not by the redirect.
2. **Upload** — PDFs with a text layer are read with `unpdf`; scanned PDFs go to Claude as a document (vision).
   One structured-output call returns every term with `clause_ref`, a verbatim `quote` and a confidence flag.
   Quotes are verified against the PDF text; anything unverifiable is downgraded to low confidence.
3. **Review** — editable terms on the left, the source clause on the right. Amber = the AI wasn't sure.
   Red = Stripe would bill it wrongly (percentage fee, duplicate fee, mixed currency) and Approve is blocked.
4. **Approve** — from reviewed terms only: 1 customer, a product + price per fee (metered prices on billing
   meters for usage), percent coupons for time-boxed discounts, and 1 subscription. Every object carries
   `metadata.contract_id` and `metadata.clause_ref`. All create calls use idempotency keys derived from the
   contract id. One `contract_activated` meter event bills the ClauseBill user $29.
5. **Done** — deep links to every Stripe object and the upcoming-invoice preview with a clause expander per line.

## Stack

Next.js (App Router, TypeScript) on Vercel · Tailwind · `stripe` · `@anthropic-ai/sdk` (Claude Opus 5.5) ·
`unpdf` · `zod`. No database: Stripe is the source of truth, and the browser holds the in-progress review.

## Running locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

| Variable | Purpose |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe **test** secret key |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of the `/api/stripe/webhook` endpoint |
| `ANTHROPIC_API_KEY` | Claude API key for extraction |
| `NEXT_PUBLIC_BASE_URL` | Public URL of the app (used for Checkout redirects) |

## Known limitations (next)

- Price step-ups are recorded in subscription metadata, not as Subscription Schedules.
- Tiered/graduated usage prices, fixed-amount discounts and monthly minimums are recorded as metadata.
- Percentage-of-revenue fees are blocked at review (Stripe prices are per unit).
