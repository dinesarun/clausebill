# ClauseBill — Make it Count hackathon build

You are building ClauseBill in ~3 hours. Deadline is hard: deployed and submitted by 13:45 IST.
Bias every decision toward the demo working end to end. Ugly-but-working beats pretty-but-broken.

## What this is

Upload a signed B2B contract PDF → AI extracts the commercial terms → human reviews each term
beside the exact contract sentence it came from → on Approve, the app creates the billing in
Stripe (customer, products, prices, subscription) → shows the upcoming-invoice preview where
every line cites its clause. The app bills its own user $29 per contract activated via a
Stripe meter. Trust rule everywhere: **AI proposes, human approves, Stripe records.**

## Stack — do not deviate

- Next.js (App Router, TypeScript) — single app, deployed on Vercel
- Tailwind for styling; no component library, no DB — in-memory store (a module-level Map)
  is fine for a demo; persist nothing
- `stripe` npm SDK (server only), `@anthropic-ai/sdk` for extraction (server only)
- No auth system. "Login" = the Stripe Checkout success callback setting a cookie with the
  customer id. That is enough.

## Env vars (Vercel + .env.local — never commit, never log, never render client-side)

- STRIPE_SECRET_KEY        (sk_test_..., organizer sandbox)
- STRIPE_WEBHOOK_SECRET    (whsec_..., from the deployed endpoint, not the CLI one)
- ANTHROPIC_API_KEY
- NEXT_PUBLIC_BASE_URL

## Stripe wiring (all in the organizer sandbox; prefix every object name with "DKP-")

Created once at startup by an idempotent `ensureOurBilling()` helper (find-by-name, else create):
1. Product "DKP ClauseBill — Contract activation"
2. Sum meter, event name `contract_activated`
3. Metered recurring price $29/month linked to that meter
4. Checkout Session factory: mode=subscription with that price → success URL sets cookie
   after the webhook confirms (see below)

Created per contract at Approve time (from reviewed terms, never raw AI output):
- Customer (the end-client in the contract, with email + country)
- One product+price per flat fee (recurring monthly, amount from reviewed terms)
- One product+metered price per usage rate (create a sum meter per usage term,
  e.g. `docs_processed`, `appointments_confirmed`)
- One subscription combining them; `metadata.clause_ref` on every object
  (e.g. "4.1", "B.2") and `metadata.contract_id`
- Fetch the upcoming invoice preview for the created subscription and return its lines
  joined with their clause refs

Webhook route `/api/stripe/webhook`:
- Verify signature against raw body. Handle `checkout.session.completed` → mark the
  customer active (this, not the redirect, grants access). Store processed event ids,
  skip duplicates.

After a successful Approve: send ONE meter event `contract_activated` value 1 for the
logged-in user's customer id, idempotency key = contract id.

## Pages

1. `/` — landing: one headline ("Your contract already knows how to bill. Stripe just
   can't read it — until now."), one Sign up button → creates Checkout session.
   Also a "View sample result" link that shows a pre-rendered result page (jury browsing
   the submitted URL must see the product without paying).
2. `/upload` — drag/drop PDF (accept any; only the 2 demo contracts must extract well).
3. `/review/[id]` — two columns: left = extracted terms as editable fields (name, type
   flat|usage|one_time|discount|minimum, amount, currency, cadence, start date); right =
   for the selected term, the verbatim contract sentence + clause ref. Approve button at
   bottom. A term the AI flagged low-confidence renders with an amber border.
4. `/done/[id]` — list of created Stripe objects with deep links to
   dashboard.stripe.com/.../test/..., the invoice-preview lines each with a
   "clause" expander, and a banner: "You were charged $29 (1 × contract_activated)".

Every page must render something sensible with no data (empty states), never a crash.

## Extraction

`/api/extract`: PDF → if text layer exists (pdf-parse), send text; if not (scanned),
send page images to Claude vision. One prompt, JSON output:

System prompt core: "Extract every commercial/billing term from this contract. Return
JSON array: {name, clause_ref, quote (verbatim sentence), type: flat|usage|one_time|
discount|minimum|term, amount, currency, unit (for usage), cadence, start_date,
confidence: high|low}. Extract only what is stated; never invent amounts; if unsure,
set confidence low. Include term length and payment terms."

Validate the JSON server-side (zod). Anything that fails validation → route the UI to
the manual-entry form state, never a broken screen.

## Build order — commit + push after each step (Vercel auto-deploys)

1. (30m) Scaffold, deploy skeleton with landing page → the submission URL is live
2. (30m) ensureOurBilling + Checkout signup + webhook → cookie session
3. (45m) /api/extract + upload + review screen (test with the 2 PDFs in /demo-contracts)
4. (40m) Approve → Stripe object creation + meter event + /done with invoice preview
5. (20m) Empty states, amber low-confidence, polish copy
6. (15m) Full run-through with UK test card 4000 0082 6000 0000; record screen; submit

## Acceptance criteria (the demo IS these, in order)

1. Checkout with UK test card completes; webhook (not redirect) activates the session
2. Contract 1 (Brightstack) extracts ≥6 terms in <60s, each with verbatim quote + clause ref
3. Edit one value, Approve → exactly 1 customer, products/prices per term, 1 subscription
   in the sandbox, clause refs visible in Stripe metadata
4. 1 `contract_activated` meter event visible on our own billing
5. Invoice preview lines each expand to show their clause
6. Contract 2 (scanned MedFlow) goes through the vision path; if it fails, the manual
   form appears — no error screen anywhere
7. The Vercel URL works logged-out on a phone

## Cut lines if behind at 13:00 (cut top-down)

1. Subscription Schedules / step-up pricing → put the step-up in metadata only, say "Next"
2. Discount terms → represent as a Stripe coupon only if trivial, else metadata
3. Clause expander on invoice lines → static clause text under each line
4. Invoice preview page → deep-link to the subscription in the Stripe dashboard instead

Never cut: Checkout signup, extract→review→approve→create, the $29 meter event.

## Hard rules

- Secrets only in env vars; never in client bundles, logs, commits, or screenshots
- All Stripe calls server-side; price/amount decisions only from reviewed terms
- Idempotency keys on create calls and meter events (contract id based)
- Shared sandbox: "DKP-" prefix on every object name; synthetic customer emails only
  (@example.com)
- Label all demo data as simulated where shown
