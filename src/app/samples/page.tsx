import Link from "next/link";
import { SAMPLES } from "@/lib/samples";

export const metadata = { title: "Sample contracts — ClauseBill" };

export default function Samples() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold tracking-widest text-indigo-600 uppercase">For mentors & judges</p>
      <h1 className="mt-1 text-3xl font-bold text-zinc-900">Try ClauseBill yourself</h1>

      <ol className="mt-6 space-y-3 rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-700">
        <li>
          <strong>1. Just looking?</strong> Open the{" "}
          <Link href="/done/sample" className="text-indigo-600 underline">sample result</Link> — a real run of the Brightstack
          contract, no sign-up needed.
        </li>
        <li>
          <strong>2. Want to run it?</strong> <Link href="/" className="text-indigo-600 underline">Sign up</Link> — it&apos;s
          Stripe <em>test mode</em>, nothing is really charged. Card <code className="rounded bg-zinc-100 px-1">4242 4242 4242 4242</code>{" "}
          (or UK <code className="rounded bg-zinc-100 px-1">4000 0082 6000 0000</code>), any future date, any CVC, any postcode.
        </li>
        <li>
          <strong>3.</strong> On the Upload page, click <strong>Try it</strong> next to any contract below — or download a PDF here
          and drag it in. Then review the terms against their clauses and Approve.
        </li>
      </ol>

      <h2 className="mt-10 text-lg font-semibold text-zinc-900">Sample contracts</h2>
      <p className="mt-1 text-sm text-zinc-500">All parties, people and amounts are fictional; every page is marked simulated.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {SAMPLES.map((x) => (
          <li key={x.file} className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium text-zinc-900">{x.title}</p>
              <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${x.kind === "Scanned" ? "bg-amber-100 text-amber-800" : "bg-zinc-100 text-zinc-600"}`}>{x.kind}</span>
            </div>
            <p className="mt-2 text-sm text-zinc-600">{x.shows}</p>
            <p className="mt-2 text-xs text-zinc-500"><strong>Expect:</strong> {x.expect}</p>
            <a href={`/samples/${x.file}`} download className="mt-3 self-start text-sm font-medium text-indigo-600 underline">
              Download PDF
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex gap-6 text-sm">
        <Link href="/upload" className="text-indigo-600 underline">Go to Upload</Link>
        <Link href="/" className="text-indigo-600 underline">Home</Link>
      </div>
    </main>
  );
}
