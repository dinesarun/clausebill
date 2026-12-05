import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">Page not found</h1>
      <p className="mt-3 text-zinc-600">That link doesn&apos;t go anywhere.</p>
      <div className="mt-8 flex gap-6">
        <Link href="/" className="text-indigo-600 underline">Home</Link>
        <Link href="/done/sample" className="text-indigo-600 underline">View sample result</Link>
      </div>
    </main>
  );
}
