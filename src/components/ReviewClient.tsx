"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadContract } from "@/lib/contract-store";
import { businessPlan, stripePlan } from "@/lib/stripe-plan";
import { BizItem, StripePanel, TechLine } from "@/components/StripePanel";
import { blankTerm, reviewIssues, TERM_TYPES, type ExtractResult, type Term } from "@/lib/terms";

type Customer = ExtractResult["customer"];
const PRICED = new Set(["flat", "usage", "one_time", "minimum"]);
const CADENCES = ["month", "quarter", "year", "one_time"];

function problems(t: Term): string[] {
  const p: string[] = [];
  if (!t.name.trim()) p.push("name");
  if (PRICED.has(t.type)) {
    if (t.amount == null || !(t.amount > 0)) p.push("amount");
    if (!t.currency?.trim()) p.push("currency");
  }
  if (t.type === "usage" && !t.unit?.trim()) p.push("unit");
  return p;
}

export default function ReviewClient({ id }: { id: string }) {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [contract, setContract] = useState<ExtractResult | null>(null);
  const [original, setOriginal] = useState<Term[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [customer, setCustomer] = useState<Customer>({ name: null, email: null, country: null });
  const [selected, setSelected] = useState(0);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    // sessionStorage is browser-only, so read it after mount.
    const c = loadContract(id);
    /* eslint-disable react-hooks/set-state-in-effect */
    setContract(c);
    if (c) {
      const start = c.status === "manual" || c.terms.length === 0 ? [blankTerm()] : c.terms;
      setOriginal(c.terms);
      setTerms(start);
      setCustomer(c.customer);
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [id]);

  if (!loaded) {
    return <main className="flex flex-1 items-center justify-center text-zinc-500">Loading…</main>;
  }

  if (!contract) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">No contract to review</h1>
        <p className="mt-3 max-w-md text-zinc-600">
          This review link has expired or was opened in a different browser tab. Upload the contract again to
          continue.
        </p>
        <div className="mt-8 flex gap-6">
          <Link href="/upload" className="text-indigo-600 underline">Upload a contract</Link>
          <Link href="/done/sample" className="text-indigo-600 underline">View sample result</Link>
        </div>
      </main>
    );
  }

  const manual = contract.status === "manual";
  const sel = terms[selected] ?? terms[0];
  const update = (i: number, patch: Partial<Term>) =>
    setTerms((ts) => ts.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  const edited = (i: number, field: keyof Term) =>
    !manual && original[i] !== undefined && original[i][field] !== terms[i][field];
  const invalid = terms.map(problems);
  const anyInvalid = invalid.some((p) => p.length > 0);
  const issues = reviewIssues(terms);
  const issuesFor = (i: number) => issues.filter((x) => x.index === i);
  const globalIssues = issues.filter((x) => x.index == null);
  const lowCount = terms.filter((t) => t.confidence === "low").length;

  async function approve() {
    setShowErrors(true);
    setError(null);
    if (anyInvalid || terms.length === 0) {
      setError("Fix the highlighted fields before approving.");
      return;
    }
    if (issues.length) {
      setError(`Resolve the ${issues.length} issue${issues.length > 1 ? "s" : ""} marked in red before approving.`);
      return;
    }
    setApproving(true);
    try {
      const res = await fetch("/api/approve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: contract!.id, filename: contract!.filename, customer, terms }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new Error(data?.error || "Approve failed");
      sessionStorage.setItem(`cb:done:${contract!.id}`, JSON.stringify(data));
      router.push(`/done/${contract!.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Approve failed. Please try again.");
    } finally {
      setApproving(false);
    }
  }

  const field = "mt-1 w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900";
  const bad = (i: number, f: string) => (showErrors && invalid[i]?.includes(f) ? " border-red-500 ring-1 ring-red-300" : "");
  const editedMark = (i: number, f: keyof Term) =>
    edited(i, f) ? <span className="ml-1 text-[10px] font-semibold text-indigo-600 uppercase">edited</span> : null;

  const plan = stripePlan(terms, customer);
  const biz = businessPlan(terms, customer);
  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6">
     <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(300px,22%)] xl:gap-6">
     <div className="min-w-0">
      <div className="mb-6">
        <p className="text-sm font-semibold tracking-widest text-indigo-600 uppercase">Review</p>
        <h1 className="mt-1 text-2xl font-bold text-zinc-900">{contract.filename}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {manual
            ? "Manual entry"
            : `${terms.length} terms proposed by AI via ${contract.path === "vision" ? "vision (scanned PDF)" : "text layer"} in ${Math.round(contract.elapsed_ms / 1000)}s`}{" "}
          · AI proposes, you approve, Stripe records.
        </p>
      </div>

      {manual && (
        <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>{contract.message || "We couldn't read this contract automatically."}</strong> Add each billing term
          below with the contract sentence it comes from.
        </div>
      )}

      {!manual && (lowCount > 0 || issues.length > 0) && (
        <div className="mb-6 flex flex-wrap gap-3 text-sm">
          {lowCount > 0 && (
            <span className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-amber-900">
              {lowCount} term{lowCount > 1 ? "s" : ""} the AI wasn&apos;t sure about — amber border, check against the clause
            </span>
          )}
          {issues.length > 0 && (
            <span className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-red-800">
              {issues.length} issue{issues.length > 1 ? "s" : ""} to fix before Stripe can bill this correctly
            </span>
          )}
        </div>
      )}

      <section className="mb-6 rounded-xl border border-zinc-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-zinc-900">Customer (billed party)</h2>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <label className="text-xs text-zinc-600">
            Name
            <input className={field} value={customer.name ?? ""} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
          </label>
          <label className="text-xs text-zinc-600">
            Billing email (from contract)
            <input className={field} value={customer.email ?? ""} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
          </label>
          <label className="text-xs text-zinc-600">
            Country (ISO code)
            <input className={field} maxLength={2} value={customer.country ?? ""} onChange={(e) => setCustomer({ ...customer, country: e.target.value.toUpperCase() })} />
          </label>
        </div>
        <p className="mt-2 text-xs text-zinc-400">Demo: Stripe receives a synthetic @example.com email, never the real one.</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {/* Left: editable terms */}
        <div className="space-y-3">
          {terms.map((t, i) => {
            const low = t.confidence === "low";
            const active = i === selected;
            const mine = issuesFor(i);
            return (
              <div
                key={i}
                onClick={() => setSelected(i)}
                className={`cursor-pointer rounded-xl border-2 bg-white p-4 transition ${
                  mine.length ? "border-red-400 bg-red-50/30" : low ? "border-amber-400 bg-amber-50/40" : active ? "border-indigo-500" : "border-zinc-200"
                } ${active ? "shadow-md ring-2 ring-indigo-200" : ""}`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-700">
                    § {t.clause_ref || "—"}
                  </span>
                  <div className="flex items-center gap-2">
                    {low && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                        Low confidence — check this
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTerms((ts) => ts.filter((_, j) => j !== i));
                        setOriginal((os) => os.filter((_, j) => j !== i));
                        setSelected(0);
                      }}
                      className="text-xs text-zinc-400 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <label className="col-span-2 text-xs text-zinc-600 sm:col-span-3">
                    Name{editedMark(i, "name")}
                    <input className={field + bad(i, "name")} value={t.name} onChange={(e) => update(i, { name: e.target.value })} />
                  </label>
                  <label className="text-xs text-zinc-600">
                    Type{editedMark(i, "type")}
                    <select className={field} value={t.type} onChange={(e) => update(i, { type: e.target.value as Term["type"] })}>
                      {TERM_TYPES.map((x) => (
                        <option key={x} value={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-zinc-600">
                    Amount{editedMark(i, "amount")}
                    <input
                      className={field + bad(i, "amount")}
                      type="number"
                      step="any"
                      min="0"
                      value={t.amount ?? ""}
                      onChange={(e) => update(i, { amount: e.target.value === "" ? null : Number(e.target.value) })}
                    />
                  </label>
                  <label className="text-xs text-zinc-600">
                    Currency{editedMark(i, "currency")}
                    <input
                      className={field + bad(i, "currency")}
                      maxLength={3}
                      value={t.currency ?? ""}
                      onChange={(e) => update(i, { currency: e.target.value.toLowerCase() || null })}
                    />
                  </label>
                  <label className="text-xs text-zinc-600">
                    Unit{editedMark(i, "unit")}
                    <input className={field + bad(i, "unit")} value={t.unit ?? ""} onChange={(e) => update(i, { unit: e.target.value || null })} />
                  </label>
                  <label className="text-xs text-zinc-600">
                    Cadence{editedMark(i, "cadence")}
                    <select className={field} value={t.cadence ?? ""} onChange={(e) => update(i, { cadence: e.target.value || null })}>
                      <option value="">—</option>
                      {CADENCES.map((x) => (
                        <option key={x} value={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-zinc-600">
                    Start date{editedMark(i, "start_date")}
                    <input
                      className={field}
                      type="date"
                      value={t.start_date ?? ""}
                      onChange={(e) => update(i, { start_date: e.target.value || null })}
                    />
                  </label>
                </div>
                {mine.map((x, k) => (
                  <p key={k} className="mt-3 rounded-md bg-red-100 px-3 py-2 text-xs text-red-800">⚠ {x.message}</p>
                ))}
                {active && t.quote && (
                  <blockquote className="mt-3 border-l-4 border-indigo-300 bg-indigo-50/50 py-2 pr-2 pl-3 font-serif text-sm leading-relaxed text-zinc-800 lg:hidden">
                    <span className="mr-1 font-mono text-xs text-indigo-700 not-italic">§ {t.clause_ref}</span>“{t.quote}”
                  </blockquote>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setTerms((ts) => [...ts, blankTerm()]);
              setSelected(terms.length);
            }}
            className="w-full rounded-xl border-2 border-dashed border-zinc-300 py-3 text-sm font-medium text-zinc-600 hover:border-indigo-400 hover:text-indigo-600"
          >
            + Add term
          </button>
          {globalIssues.map((x, k) => (
            <p key={k} className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">⚠ {x.message}</p>
          ))}
        </div>

        {/* Right: source clause for the selected term */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          {sel ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-5">
              <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">Source in contract</p>
              {manual || !sel.quote ? (
                <>
                  <label className="mt-3 block text-xs text-zinc-600">
                    Clause ref
                    <input className={field} value={sel.clause_ref} onChange={(e) => update(selected, { clause_ref: e.target.value })} />
                  </label>
                  <label className="mt-3 block text-xs text-zinc-600">
                    Contract sentence (paste verbatim)
                    <textarea
                      className={field + " min-h-28"}
                      value={sel.quote}
                      onChange={(e) => update(selected, { quote: e.target.value })}
                    />
                  </label>
                </>
              ) : (
                <>
                  <p className="mt-3 font-mono text-sm text-indigo-700">Clause {sel.clause_ref}</p>
                  <blockquote className="mt-2 border-l-4 border-indigo-300 bg-indigo-50/50 py-2 pr-2 pl-4 font-serif text-base leading-relaxed text-zinc-800">
                    “{sel.quote}”
                  </blockquote>
                  <p className="mt-3 text-xs text-zinc-500">
                    {contract.path === "vision"
                      ? "Read from the scanned page by AI vision."
                      : sel.confidence === "high"
                        ? "✓ Quote verified verbatim against the PDF text."
                        : "Quote could not be verified — check it against the contract."}
                  </p>
                </>
              )}
              {sel.notes && (
                <div className="mt-4 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
                  <p className="text-xs font-semibold text-zinc-500">AI notes</p>
                  <p className="mt-1">{sel.notes}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-sm text-zinc-500">
              Select a term to see where it comes from.
            </div>
          )}
        </aside>
      </div>

      <div className="sticky bottom-0 mt-8 -mx-4 border-t border-zinc-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-zinc-600">
            {error ? (
              <span className="text-red-600">{error}</span>
            ) : (
              <>Approving creates the customer, prices and subscription in Stripe (test mode) and charges you $29.</>
            )}
          </p>
          <button
            type="button"
            onClick={approve}
            disabled={approving}
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow hover:bg-indigo-500 disabled:opacity-60"
          >
            {approving ? "Creating billing in Stripe…" : `Approve ${terms.length} terms`}
          </button>
        </div>
      </div>
     </div>
     <div className="mt-8 xl:mt-0">
      <div className="xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-auto">
        <StripePanel
          title="What Stripe will set up when you approve"
          highlight={biz.firstInvoice ? `≈ ${biz.firstInvoice}` : null}
          highlightLabel={`First regular invoice${biz.startsOn ? ` · ${biz.startsOn}` : ""}`}
          note={issues.length > 0
            ? <span className="text-red-700">Fix the items marked <strong>!</strong> before approving — Stripe would bill them wrongly.</span>
            : <>Nothing has been sent to Stripe yet. It updates as you edit, and approving twice never creates duplicates.</>}
          technical={plan.map((l, k) => <TechLine key={k} method={l.method} path={l.path} text={l.what} status={l.tone === "blocked" ? "blocked" : undefined} />)}
        >
          {biz.rows.map((r, k) => (
            <BizItem key={k} state={r.state === "warn" ? "warn" : r.label.startsWith("Noted") ? "info" : "todo"} label={r.label} value={r.value} clause={r.clause} />
          ))}
        </StripePanel>
      </div>
     </div>
     </div>
    </main>
  );
}
