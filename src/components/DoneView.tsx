import Link from "next/link";
import type { ApproveResult, StripeCall } from "@/lib/approve-types";
import { BizItem, StripePanel, TechLine } from "./StripePanel";

const fmt = (minor: number, cur: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: cur.toUpperCase() }).format(minor / 100);
const day = (t: number | null) => (t ? new Date(t * 1000).toISOString().slice(0, 10) : "—");
const KIND_LABEL: Record<string, string> = {
  customer: "Customer", product: "Product", price: "Price", meter: "Meter", coupon: "Coupon", subscription: "Subscription", schedule: "Schedule",
};

const PATHS: Record<string, string> = {
  customer: "/v1/customers", product: "/v1/products", price: "/v1/prices", meter: "/v1/billing/meters",
  coupon: "/v1/coupons", subscription: "/v1/subscriptions", schedule: "/v1/subscription_schedules",
};

/** Results saved before the API log existed: rebuild an approximate log from the created objects. */
function logOf(r: ApproveResult): StripeCall[] {
  if (r.stripe_log?.length) return r.stripe_log;
  const derived: StripeCall[] = r.objects.map((o) => ({ method: "POST", path: PATHS[o.kind], id: o.id, what: o.label, clause: o.clause_ref, status: "created", ms: 0 }));
  if (r.invoice_preview) derived.push({ method: "POST", path: "/v1/invoices/create_preview", id: null, what: `Upcoming invoice: ${r.invoice_preview.lines.length} lines`, status: "created", ms: 0 });
  derived.push({ method: "POST", path: "/v1/billing/meter_events", id: null, what: "contract_activated · value 1", status: r.meter_event.ok ? "created" : "failed", ms: 0 });
  return derived;
}

export default function DoneView({ r, sample = false }: { r: ApproveResult; sample?: boolean }) {
  const log = logOf(r);
  const totalMs = log.reduce((m, c) => Math.max(m, c.ms), 0);
  const inv = r.invoice_preview;
  const dueDays = Number(/(\d+)d$/.exec(log.find((c) => c.path === "/v1/subscriptions")?.what ?? "")?.[1] ?? 0) || null;
  // Business wording: "Platform fee $2,000/month", "Document overage $0.06/document".
  const nice = (detail: string) =>
    detail
      .replace(/, billed in arrears.*$/, "")
      .replace(/\b([A-Z]{3}) ([\d,.]+)/g, (_, c: string, n: string) => (c === "USD" ? `$${n}` : `${c} ${n}`))
      .replace(/ per /g, "/");
  const niceDate = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const charges = r.applied.filter((a) => /Subscription item|Metered|One-time/.test(a.how)).map((a) => `${a.name} ${nice(a.detail)}`);
  const coupon = r.applied.find((a) => a.how === "Coupon");
  const rises = r.applied.filter((a) => /Schedule phase|step-up/i.test(a.how));
  const notes = r.applied.filter((a) => /metadata/i.test(a.how) && !/step-up|due days/i.test(a.how)).map((a) => a.name);
  const counts = r.objects.reduce<Record<string, number>>((a, o) => ((a[o.kind] = (a[o.kind] ?? 0) + 1), a), {});
  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6">
     <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(300px,22%)] xl:gap-6">
     <div className="min-w-0">
      {sample && (
        <div className="mb-4 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          <strong>Sample result</strong> — a real run of the Brightstack demo contract in the Stripe test sandbox,
          shown so you can see the product without signing up. All data is simulated.{" "}
          <Link href="/" className="underline">Try it yourself →</Link>
        </div>
      )}

      <div
        className={`mb-6 rounded-xl border px-5 py-4 ${r.meter_event.ok ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}
      >
        <p className="text-lg font-semibold">
          {r.meter_event.ok
            ? "You were charged $29 (1 × contract_activated)"
            : "Billing created — your $29 activation charge didn't record yet"}
        </p>
        <p className="mt-1 text-sm opacity-80">
          {r.meter_event.ok
            ? `Metered on ClauseBill's own Stripe billing, deduplicated by contract id ${r.contract_id.slice(0, 8)}…`
            : r.meter_event.error}
        </p>
      </div>

      <p className="text-sm font-semibold tracking-widest text-indigo-600 uppercase">Approved · recorded in Stripe</p>
      <h1 className="mt-1 text-2xl font-bold text-zinc-900">{r.filename}</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {r.customer.name} · subscription <span className="font-mono">{r.subscription.status}</span> ·{" "}
        {Object.entries(counts).map(([k, n]) => `${n} ${KIND_LABEL[k].toLowerCase()}${n > 1 ? "s" : ""}`).join(", ")} · test mode, simulated data
      </p>

      {/* Invoice preview */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900">Upcoming invoice preview</h2>
        {inv ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <p className="border-b border-zinc-100 px-4 py-2 text-xs text-zinc-500">
              From Stripe&apos;s invoice preview · period {day(inv.period_start)} → {day(inv.period_end)} · every line cites its clause
            </p>
            <ul className="divide-y divide-zinc-100">
              {inv.lines.map((l, i) => (
                <li key={i} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm text-zinc-900">{l.description}</p>
                      {l.quantity != null && l.quantity !== 1 && <p className="text-xs text-zinc-500">Qty {l.quantity}</p>}
                    </div>
                    <p className="shrink-0 font-mono text-sm text-zinc-900">{fmt(l.amount, l.currency)}</p>
                  </div>
                  {l.clause_ref ? (
                    <details className="group mt-1">
                      <summary className="cursor-pointer text-xs font-medium text-indigo-600 select-none">
                        Clause {l.clause_ref} <span className="text-zinc-400 group-open:hidden">· show quote</span>
                        <span className="hidden text-zinc-400 group-open:inline">· hide</span>
                      </summary>
                      <blockquote className="mt-2 border-l-4 border-indigo-300 bg-indigo-50/50 py-2 pr-2 pl-3 font-serif text-sm leading-relaxed text-zinc-800">
                        “{l.quote}”
                      </blockquote>
                    </details>
                  ) : (
                    <p className="mt-1 text-xs text-zinc-400">No clause (Stripe-generated line)</p>
                  )}
                </li>
              ))}
            </ul>
            <div className="space-y-1 border-t border-zinc-200 bg-zinc-50 px-4 py-3 text-sm">
              <div className="flex justify-between text-zinc-600"><span>Subtotal</span><span className="font-mono">{fmt(inv.subtotal, inv.currency)}</span></div>
              {inv.total_discount > 0 && (
                <div className="flex justify-between text-emerald-700"><span>Discounts</span><span className="font-mono">−{fmt(inv.total_discount, inv.currency)}</span></div>
              )}
              <div className="flex justify-between font-semibold text-zinc-900"><span>Total</span><span className="font-mono">{fmt(inv.total, inv.currency)}</span></div>
              <p className="pt-1 text-xs text-zinc-500">Usage lines show $0 until usage is reported; they bill in arrears.</p>
            </div>
          </div>
        ) : (
          <p className="mt-3 rounded-lg border border-dashed border-zinc-300 p-4 text-sm text-zinc-600">
            Stripe didn&apos;t return a preview.{" "}
            <a href={r.subscription.url} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
              Open the subscription in the Stripe dashboard →
            </a>
          </p>
        )}
      </section>

      {/* How each term was recorded */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900">How each approved term was recorded</h2>
        <ul className="mt-3 space-y-2">
          {r.applied.map((a, i) => (
            <li key={i} className="rounded-lg border border-zinc-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-700">§ {a.clause_ref || "—"}</span>
                <span className="text-sm font-medium text-zinc-900">{a.name}</span>
                <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">{a.how}</span>
              </div>
              <p className="mt-1 text-sm text-zinc-600">{a.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Created objects */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900">Objects created in Stripe</h2>
        <p className="mt-1 text-xs text-zinc-500">Every object carries metadata.contract_id and metadata.clause_ref. Links open the Stripe test dashboard.</p>
        <ul className="mt-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
          {r.objects.map((o) => (
            <li key={o.kind + o.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <div className="min-w-0">
                <span className="mr-2 inline-block w-24 text-xs font-semibold text-zinc-500 uppercase">{KIND_LABEL[o.kind]}</span>
                <span className="text-sm text-zinc-900">{o.label}</span>
                {o.clause_ref && <span className="ml-2 font-mono text-xs text-indigo-700">§ {o.clause_ref}</span>}
              </div>
              <a href={o.url} target="_blank" rel="noreferrer" className="font-mono text-xs text-indigo-600 underline">
                {o.id}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex gap-6 text-sm">
        <Link href="/upload" className="text-indigo-600 underline">Upload another contract</Link>
        <Link href="/" className="text-indigo-600 underline">Home</Link>
      </div>
     </div>
     <div className="mt-8 xl:mt-0">
      <div className="xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-auto">
        <StripePanel
          eyebrow="Done in Stripe"
          title={totalMs ? `Billing set up in ${(totalMs / 1000).toFixed(1)} seconds` : "Billing set up"}
          highlight={inv ? fmt(inv.total, inv.currency) : null}
          highlightLabel={`First regular invoice${inv?.period_end ? ` · ${new Date(inv.period_end * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}` : ""}${dueDays ? ` · due in ${dueDays} days` : ""}`}
          note={<>Safe to retry — approving this contract again won&apos;t create duplicates. Every item in Stripe is tagged with the contract clause it came from.</>}
          technical={log.map((c, k) => <TechLine key={k} method={c.method} path={c.path} text={`${c.what}${c.id ? ` — ${c.id}` : ""}`} status={c.status} />)}
        >
          <BizItem state="done" label="Customer created" value={r.customer.name.replace(/^DKP-/, "")} href={r.customer.url} />
          {charges.length > 0 && <BizItem state="done" label="Charges set up" value={charges.join(" · ")} />}
          {coupon && <BizItem state="done" label="Discount applied" value={coupon.detail.replace(/ on clause ([\w.]+)$/, " on the §$1 fee")} clause={coupon.clause_ref} />}
          {rises.map((a, k) => <BizItem key={k} state="done" label="Price rise scheduled" value={nice(a.detail.replace(/ \(schedule .*\)$/, "")).replace(/ replaces the base fee from (\d{4}-\d{2}-\d{2})/, (_, d: string) => ` from ${niceDate(d)}`)} clause={a.clause_ref} />)}
          {notes.length > 0 && <BizItem state="info" label="Kept as notes for your team" value={notes.join(" · ")} />}
          <BizItem state="done" label="Subscription live" value={`Invoices emailed${dueDays ? `, due in ${dueDays} days` : ""}`} href={r.subscription.url} />
          <BizItem state={r.meter_event.ok ? "done" : "warn"} label="ClauseBill fee" value={r.meter_event.ok ? "You were charged $29 for this contract" : "Activation fee not recorded yet"} />
        </StripePanel>
      </div>
     </div>
     </div>
    </main>
  );
}
