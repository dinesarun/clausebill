import Link from "next/link";

export default async function Activating({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const sessionId = (await searchParams).session_id;
  const retry = sessionId
    ? `/api/checkout/success?session_id=${encodeURIComponent(sessionId)}`
    : null;
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {retry && <meta httpEquiv="refresh" content={`2;url=${retry}`} />}
      <h1 className="text-2xl font-bold text-zinc-900">Activating your account…</h1>
      <p className="mt-4 max-w-md text-zinc-600">
        Payment received. We&apos;re waiting for Stripe to confirm it via webhook — access is granted
        by Stripe&apos;s confirmation, not by this redirect. This usually takes a few seconds.
      </p>
      {retry ? (
        <Link href={retry} className="mt-8 text-indigo-600 underline">
          Check again
        </Link>
      ) : (
        <Link href="/" className="mt-8 text-indigo-600 underline">
          Back to start
        </Link>
      )}
    </main>
  );
}
