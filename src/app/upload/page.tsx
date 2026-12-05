import Link from "next/link";
import { getActiveCustomerId } from "@/lib/session";
import UploadDropzone from "@/components/UploadDropzone";

export default async function Upload() {
  const customerId = await getActiveCustomerId();
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {customerId ? (
        <>
          <p className="text-sm font-semibold text-emerald-600">✓ Account active (confirmed by Stripe webhook)</p>
          <h1 className="mt-4 mb-2 text-3xl font-bold text-zinc-900">Upload a contract</h1>
          <p className="mb-8 max-w-xl text-zinc-600">
            AI proposes the billing terms. You review each one beside the sentence it came from. Nothing is
            billed until you approve.
          </p>
          <UploadDropzone />
        </>
      ) : (
        <>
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
        </>
      )}
    </main>
  );
}
