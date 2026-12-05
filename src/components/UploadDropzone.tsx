"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { saveContract } from "@/lib/contract-store";
import type { ExtractResult } from "@/lib/terms";

export default function UploadDropzone() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  async function upload(file: File) {
    setError(null);
    setSeconds(0);
    setBusy(file.name);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body });
      if (res.status === 401) {
        setError("Your session has expired. Sign up again from the home page.");
        return;
      }
      const data = (await res.json()) as ExtractResult;
      if (!data?.id) throw new Error("bad response");
      saveContract(data);
      router.push(`/review/${data.id}`);
    } catch {
      setError("Something went wrong uploading that file. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  function pick(files: FileList | null) {
    const f = files?.[0];
    if (f && !busy) void upload(f);
  }

  return (
    <div className="w-full max-w-xl">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !busy && input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !busy && input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files);
        }}
        className={`flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
          drag ? "border-indigo-500 bg-indigo-50" : "border-zinc-300 bg-white hover:border-indigo-400"
        } ${busy ? "cursor-wait opacity-90" : ""}`}
      >
        {busy ? (
          <>
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            <p className="mt-4 font-medium text-zinc-900">Reading {busy}…</p>
            <p className="mt-1 text-sm text-zinc-500">
              AI is extracting the billing terms ({seconds}s). Usually 15–30 seconds.
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold text-zinc-900">Drop a signed contract PDF here</p>
            <p className="mt-2 text-sm text-zinc-500">or click to choose a file · max 4 MB · scanned PDFs work too</p>
          </>
        )}
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            pick(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}
    </div>
  );
}
