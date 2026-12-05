import Link from "next/link";
import { getAccountSummary, getActiveCustomerId } from "@/lib/session";
import UploadDropzone from "@/components/UploadDropzone";
import { StripePanel, StripeLine } from "@/components/StripePanel";

export default async function Upload() {
  const customerId = await getActiveCustomerId();
  if (!customerId) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">Sign up to upload a contract</h1>
        <p className="mt-4 max-w-md text-zinc-600">
          Sign-up runs in Stripe test mode — nothing is really charged (card 4242 4242 4242 4242, any future date, any CVC).
          Sample contracts are ready for you once you&apos;re in.
        </p>
        <div className="mt-8 flex gap-6">
          <Link href="/" className="text-indigo-600 underline">Go to sign up</Link>
          <Link href="/samples" className="text-indigo-600 underline">See sample contracts</Link>
          <Link href="/done/sample" className="text-indigo-600 underline">View sample result</Link>
        </div>
      </main>
    );
  }

  const acct = await getAccountSummary(customerId);
  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-12 sm:px-6">
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(300px,22%)] xl:gap-6">
        <div className="flex min-w-0 flex-col items-center text-center">
          <p className="text-sm font-semibold text-emerald-600">✓ Account active (confirmed by Stripe webhook)</p>
          <h1 className="mt-4 mb-2 text-3xl font-bold text-zinc-900">Upload a contract</h1>
          <p className="mb-8 max-w-xl text-zinc-600">
            AI proposes the billing terms. You review each one beside the sentence it came from. Nothing is billed until you
            approve.
          </p>
          <UploadDropzone />
        </div>
        <div className="mt-10 xl:mt-0">
          <div className="xl:sticky xl:top-4">
            <StripePanel
              title="Stripe right now"
              subtitle="Your ClauseBill account, as Stripe sees it."
              footer={<>Uploading and AI extraction make <strong>no Stripe calls</strong>. Stripe is only written to when you click Approve — and only with the terms you approved.</>}
            >
              <StripeLine
                method="GET"
                path="/v1/customers/:id"
                what={`You: ${acct?.customerName ?? "your customer"}`}
                detail="metadata.clausebill_active = true"
                id={customerId}
                href={acct ? `${acct.dashboard}/customers/${customerId}` : undefined}
                status="reused"
              />
              <StripeLine
                method="POST"
                path="webhook · checkout.session.completed"
                what="Signature verified → account activated"
                detail="Access comes from this signed event, not from the Checkout redirect."
                id={acct?.activationEvent}
                href={acct?.activationEvent ? `${acct.dashboard}/events/${acct.activationEvent}` : undefined}
                status="created"
              />
              <StripeLine
                method="GET"
                path="/v1/subscriptions/:id"
                what="Your plan: $29 per contract activated"
                detail="Metered price on meter contract_activated (sum), billed monthly"
                id={acct?.subscriptionId}
                href={acct?.subscriptionId ? `${acct.dashboard}/subscriptions/${acct.subscriptionId}` : undefined}
                status="reused"
              />
              <StripeLine method="POST" path="/v1/billing/meter_events" what="Next: contract_activated · value 1" detail="Sent once when you approve a contract (identifier = contract id)." status="planned" tone="muted" />
            </StripePanel>
          </div>
        </div>
      </div>
    </main>
  );
}
