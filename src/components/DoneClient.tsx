"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DoneView from "./DoneView";
import type { ApproveResult } from "@/lib/approve-types";

export default function DoneClient({ id }: { id: string }) {
  const [state, setState] = useState<{ loaded: boolean; r: ApproveResult | null }>({ loaded: false, r: null });
  useEffect(() => {
    let r: ApproveResult | null = null;
    try {
      const raw = sessionStorage.getItem(`cb:done:${id}`);
      r = raw ? (JSON.parse(raw) as ApproveResult) : null;
    } catch {
      r = null;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ loaded: true, r: r && Array.isArray(r.objects) ? r : null });
  }, [id]);

  if (!state.loaded) return <main className="flex flex-1 items-center justify-center text-zinc-500">Loading…</main>;
  if (!state.r) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">No approved contract here</h1>
        <p className="mt-3 max-w-md text-zinc-600">
          This result isn&apos;t available in this browser tab. Your billing is safe in Stripe — open the dashboard, or
          see a sample result.
        </p>
        <div className="mt-8 flex gap-6">
          <Link href="/done/sample" className="text-indigo-600 underline">View sample result</Link>
          <Link href="/upload" className="text-indigo-600 underline">Upload a contract</Link>
        </div>
      </main>
    );
  }
  return <DoneView r={state.r} />;
}
