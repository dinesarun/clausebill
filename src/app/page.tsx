import Link from "next/link";
import { cookies } from "next/headers";
import { getActiveCustomerId, SESSION_COOKIE } from "@/lib/session";

const NOTICES: Record<string, string> = {
  canceled: "Checkout canceled — no charge was made.",
  checkout: "We couldn't start checkout. Please try again.",
  activation: "We couldn't confirm your payment yet. Please try again.",
};

const STEPS = [
  { n: "1", title: "Upload the signed PDF", body: "Text or scanned. AI reads every commercial term — fees, usage rates, discounts, step-ups, payment terms." },
  { n: "2", title: "Approve beside the clause", body: "Each proposed term sits next to the exact sentence it came from. Edit anything; unsure terms are flagged amber." },
  { n: "3", title: "Stripe records it", body: "Customer, products, prices, meters and the subscription are created — every object tagged with its clause." },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; canceled?: string }>;
}) {
  const sp = await searchParams;
  const notice = sp.canceled ? NOTICES.canceled : sp.error ? NOTICES[sp.error] : undefined;
  // Only ask Stripe if a session cookie exists, so logged-out visitors get a fast page.
  const signedIn = (await cookies()).has(SESSION_COOKIE) ? !!(await getActiveCustomerId()) : false;

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-3xl text-center">
        {notice && (
          <p className="mb-8 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">{notice}</p>
        )}
        <h1 className="text-3xl leading-tight font-bold text-zinc-900 sm:text-5xl">
          Your contract already knows how to bill. Stripe just can&apos;t read it — until now.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600">
          Upload a signed B2B contract. AI proposes the billing terms, you approve each one beside the clause it came
          from, and Stripe records it.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {signedIn ? (
            <Link href="/upload" className="rounded-lg bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow hover:bg-indigo-500">
              Upload a contract →
            </Link>
          ) : (
            <form action="/api/checkout" method="POST">
              <button type="submit" className="rounded-lg bg-indigo-600 px-8 py-3 text-base font-semibold text-white shadow hover:bg-indigo-500">
                Sign up — $29 per contract activated
              </button>
            </form>
          )}
          <Link href="/done/sample" className="text-base font-medium text-indigo-600 underline underline-offset-4 hover:text-indigo-500">
            View sample result →
          </Link>
        </div>
        {!signedIn && (
          <p className="mt-3 text-xs text-zinc-400">
            Test mode — nothing is really charged: card 4242 4242 4242 4242 (or UK 4000 0082 6000 0000), any future date, any CVC.{" "}
            <Link href="/samples" className="underline">No contract? We have samples.</Link>
          </p>
        )}
      </div>

      <ol className="mt-16 grid w-full max-w-4xl gap-4 sm:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.n} className="rounded-xl border border-zinc-200 bg-white p-5 text-left">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">{s.n}</span>
            <p className="mt-3 font-semibold text-zinc-900">{s.title}</p>
            <p className="mt-1 text-sm text-zinc-600">{s.body}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
