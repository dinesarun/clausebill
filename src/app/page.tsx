import Link from "next/link";

const NOTICES: Record<string, string> = {
  canceled: "Checkout canceled — no charge was made.",
  checkout: "We couldn't start checkout. Please try again.",
  activation: "We couldn't confirm your payment yet. Please try again.",
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; canceled?: string }>;
}) {
  const sp = await searchParams;
  const notice = sp.canceled ? NOTICES.canceled : sp.error ? NOTICES[sp.error] : undefined;
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl text-center">
        {notice && (
          <p className="mb-8 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {notice}
          </p>
        )}
        <p className="mb-6 text-sm font-semibold tracking-widest text-indigo-600 uppercase">
          ClauseBill
        </p>
        <h1 className="text-3xl leading-tight font-bold text-zinc-900 sm:text-5xl">
          Your contract already knows how to bill. Stripe just can&apos;t read
          it — until now.
        </h1>
        <p className="mt-6 text-lg text-zinc-600">
          Upload a signed B2B contract. AI proposes the billing terms, you
          approve each one beside the clause it came from, and Stripe records
          it.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <form action="/api/checkout" method="POST">
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow hover:bg-indigo-500"
            >
              Sign up — $29 per contract activated
            </button>
          </form>
          <Link
            href="/done/sample"
            className="text-base font-medium text-indigo-600 underline underline-offset-4 hover:text-indigo-500"
          >
            View sample result →
          </Link>
        </div>
        <p className="mt-12 text-xs text-zinc-400">
          AI proposes · human approves · Stripe records. Demo runs in a Stripe
          test sandbox; all data is simulated.
        </p>
      </div>
    </main>
  );
}
