import Link from "next/link";
import { getActiveCustomerId } from "@/lib/session";

// Placeholder until step 3 (upload + extract). Shows session state so login can be verified.
export default async function Upload() {
  const customerId = await getActiveCustomerId();
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {customerId ? (
        <>
          <p className="text-sm font-semibold text-emerald-600">✓ Account active (confirmed by Stripe webhook)</p>
          <h1 className="mt-4 text-2xl font-bold text-zinc-900">Upload a contract</h1>
          <p className="mt-4 text-zinc-600">Contract upload is coming next.</p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-zinc-900">Sign up to upload a contract</h1>
          <p className="mt-4 text-zinc-600">You need an active ClauseBill account first.</p>
          <Link href="/" className="mt-8 text-indigo-600 underline">Go to sign up</Link>
        </>
      )}
    </main>
  );
}
