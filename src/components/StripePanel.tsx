import type { ReactNode } from "react";

/** Right-rail panel: what is happening in Stripe, in plain business language. */
export function StripePanel({
  eyebrow = "In Stripe",
  title,
  highlight,
  highlightLabel,
  children,
  note,
  technical,
}: {
  eyebrow?: string;
  title: string;
  highlight?: string | null;
  highlightLabel?: string;
  children: ReactNode;
  note?: ReactNode;
  technical?: ReactNode;
}) {
  return (
    <aside className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="border-b border-zinc-100 px-5 pt-4 pb-3">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#635bff] uppercase">
          <span className="inline-block h-2 w-2 rounded-full bg-[#635bff]" />
          {eyebrow}
          <span className="ml-auto rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium tracking-normal text-zinc-500 normal-case">test mode</span>
        </p>
        <p className="mt-2 text-lg leading-snug font-semibold text-zinc-900">{title}</p>
      </div>
      {highlight && (
        <div className="border-b border-zinc-100 bg-[#635bff]/5 px-5 py-3">
          <p className="text-xs text-zinc-500">{highlightLabel}</p>
          <p className="text-2xl font-bold text-zinc-900">{highlight}</p>
        </div>
      )}
      <ul className="space-y-3 px-5 py-4">{children}</ul>
      {note && <p className="border-t border-zinc-100 px-5 py-3 text-xs leading-relaxed text-zinc-600">{note}</p>}
      {technical && (
        <details className="group border-t border-zinc-100 px-5 py-2.5">
          <summary className="cursor-pointer text-xs text-zinc-400 select-none hover:text-zinc-600">Technical details (for engineers)</summary>
          <div className="mt-2 space-y-1.5">{technical}</div>
        </details>
      )}
    </aside>
  );
}

const ICON: Record<string, { mark: string; cls: string }> = {
  done: { mark: "✓", cls: "bg-emerald-500 text-white" },
  todo: { mark: "", cls: "border-2 border-zinc-300 bg-white" },
  warn: { mark: "!", cls: "bg-red-500 text-white" },
  info: { mark: "i", cls: "bg-zinc-200 text-zinc-600" },
};

export function BizItem({ state, label, value, clause, href }: { state: "done" | "todo" | "warn" | "info"; label: string; value: string; clause?: string; href?: string }) {
  const i = ICON[state];
  return (
    <li className="flex gap-3">
      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${i.cls}`}>{i.mark}</span>
      <div className="min-w-0">
        <p className={`text-[11px] font-semibold tracking-wide uppercase ${state === "warn" ? "text-red-600" : "text-zinc-400"}`}>{label}</p>
        <p className={`text-sm leading-snug ${state === "warn" ? "text-red-700" : "text-zinc-900"}`}>
          {value}
          {clause && <span className="ml-1.5 inline-block rounded bg-zinc-100 px-1 py-px font-mono text-[10px] whitespace-nowrap text-zinc-500">§ {clause}</span>}
        </p>
        {href && (
          <a href={href} target="_blank" rel="noreferrer" className="text-xs text-[#635bff] hover:underline">View in Stripe →</a>
        )}
      </div>
    </li>
  );
}

/** One compact technical line (inside the collapsed "Technical details"). */
export function TechLine({ method, path, text, status }: { method: string; path: string; text?: string; status?: string }) {
  return (
    <p className="font-mono text-[10px] leading-snug text-zinc-500">
      <span className="font-bold text-zinc-600">{method}</span> {path}
      {status && <span className="text-zinc-400"> · {status}</span>}
      {text && <span className="block font-sans text-[10px] text-zinc-400">{text}</span>}
    </p>
  );
}
