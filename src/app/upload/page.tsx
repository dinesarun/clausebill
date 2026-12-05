import Link from "next/link";
import { getAccountSummary, getActiveCustomerId } from "@/lib/session";
import UploadDropzone from "@/components/UploadDropzone";
import { BizItem, StripePanel, TechLine } from "@/components/StripePanel";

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
              eyebrow="Your Stripe account"
              title="You're set up to bill contracts"
              note={<>Reading the contract happens here in ClauseBill. <strong>Nothing is sent to Stripe until you approve</strong> — and only the terms you approved.</>}
              technical={<>
                <TechLine method="GET" path={`/v1/customers/${customerId}`} text="metadata.clausebill_active = true" />
                <TechLine method="EVENT" path="checkout.session.completed" text={acct?.activationEvent ?? "signature-verified webhook"} />
                <TechLine method="GET" path={`/v1/subscriptions/${acct?.subscriptionId ?? ":id"}`} text="metered price on meter contract_activated" />
              </>}
            >
              <BizItem state="done" label="Payment confirmed" value="Confirmed by Stripe itself, not just the checkout page" href={acct?.activationEvent ? `${acct.dashboard}/events/${acct.activationEvent}` : undefined} />
              <BizItem state="done" label="Your plan" value="$29 per contract you activate — billed monthly" href={acct?.subscriptionId ? `${acct.dashboard}/subscriptions/${acct.subscriptionId}` : undefined} />
              <BizItem state="todo" label="Next" value="Upload a contract and review its terms" />
            </StripePanel>
          </div>
        </div>
      </div>
    </main>
  );
}
