import type { ReactNode } from "react";

/** Right-rail panel that narrates, in Stripe's own terms, what is happening in Stripe. */
export function StripePanel({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <aside className="overflow-hidden rounded-xl border border-[#635bff]/30 bg-white shadow-sm">
      <div className="bg-[#635bff] px-4 py-3 text-white">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold tracking-tight">Stripe</p>
          <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase">test mode</span>
        </div>
        <p className="mt-1 text-base leading-snug font-semibold">{title}</p>
        {subtitle && <p className="mt-0.5 text-xs text-white/80">{subtitle}</p>}
      </div>
      <div className="divide-y divide-zinc-100">{children}</div>
      {footer && <div className="border-t border-zinc-100 bg-zinc-50 px-4 py-3 text-xs text-zinc-500">{footer}</div>}
    </aside>
  );
}

const STATUS: Record<string, string> = {
  created: "bg-emerald-50 text-emerald-700",
  reused: "bg-sky-50 text-sky-700",
  replayed: "bg-amber-50 text-amber-700",
  failed: "bg-red-50 text-red-700",
  planned: "bg-zinc-100 text-zinc-500",
  blocked: "bg-red-50 text-red-700",
};

export function StripeLine(p: {
  method: string;
  path: string;
  what: string;
  detail?: string;
  clause?: string;
  id?: string | null;
  href?: string;
  status?: string;
  tone?: "normal" | "muted" | "blocked";
}) {
  const blocked = p.tone === "blocked";
  return (
    <div className={`px-4 py-2.5 ${p.tone === "muted" ? "opacity-70" : ""} ${blocked ? "bg-red-50/50" : ""}`}>
      <div className="flex items-center gap-1.5">
        <span className={`rounded px-1 py-px font-mono text-[10px] font-bold ${p.method === "GET" ? "bg-sky-100 text-sky-700" : "bg-emerald-100 text-emerald-700"}`}>{p.method}</span>
        <span className={`truncate font-mono text-[11px] text-zinc-700 ${blocked ? "line-through" : ""}`}>{p.path}</span>
        {p.status && <span className={`ml-auto shrink-0 rounded px-1.5 py-px text-[10px] font-medium ${STATUS[p.status] ?? STATUS.planned}`}>{p.status}</span>}
      </div>
      <p className={`mt-1 text-xs leading-snug text-zinc-900 ${blocked ? "line-through decoration-red-400" : ""}`}>
        {p.what}
        {p.clause && <span className="ml-1 font-mono text-[10px] text-[#635bff]">§ {p.clause}</span>}
      </p>
      {p.detail && <p className="mt-0.5 text-[11px] leading-snug text-zinc-500">{p.detail}</p>}
      {p.id &&
        (p.href ? (
          <a href={p.href} target="_blank" rel="noreferrer" className="mt-0.5 block truncate font-mono text-[10px] text-[#635bff] underline">{p.id}</a>
        ) : (
          <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-500">{p.id}</p>
        ))}
    </div>
  );
}
