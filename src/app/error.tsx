"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">Something went wrong on this page</h1>
      <p className="mt-3 max-w-md text-zinc-600">Nothing was billed by this error. Try again, or start over from the home page.</p>
      <div className="mt-8 flex gap-6">
        <button type="button" onClick={reset} className="text-indigo-600 underline">Try again</button>
        <Link href="/" className="text-indigo-600 underline">Home</Link>
        <Link href="/done/sample" className="text-indigo-600 underline">View sample result</Link>
      </div>
    </main>
  );
}
