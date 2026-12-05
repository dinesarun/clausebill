import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getActiveCustomerId } from "@/lib/session";
import { extractTerms, verifyQuotes } from "@/lib/extract";
import type { ExtractResult } from "@/lib/terms";

export const maxDuration = 120;

const MAX_BYTES = 4 * 1024 * 1024; // under Vercel's 4.5 MB body limit
const MIN_TEXT_CHARS = 200; // below this we treat the PDF as scanned

let lastTextError: string | null = null;

async function pdfText(buf: Buffer): Promise<string> {
  lastTextError = null;
  try {
    const { extractText, getDocumentProxy } = await import("unpdf");
    // Copy: PDF.js takes ownership of the bytes, and we may still send them to vision.
    const pdf = await getDocumentProxy(new Uint8Array(buf), { maxImageSize: 16_777_216 });
    if (pdf.numPages > 50) return "";
    const { text } = await extractText(pdf, { mergePages: true });
    return text.trim();
  } catch (err) {
    lastTextError = err instanceof Error ? err.message.slice(0, 200) : "unknown";
    console.error("text-layer read failed, using vision path:", lastTextError);
    return "";
  }
}

export async function POST(req: NextRequest) {
  const started = Date.now();
  const id = randomUUID();
  const manual = (filename: string, message: string, path: ExtractResult["path"] = "none") =>
    NextResponse.json<ExtractResult>({
      id, filename, path, status: "manual", message,
      customer: { name: null, email: null, country: null }, terms: [], elapsed_ms: Date.now() - started,
    });

  if (!(await getActiveCustomerId())) {
    return NextResponse.json({ error: "Sign up first" }, { status: 401 });
  }

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("file");
    file = f instanceof File ? f : null;
  } catch {
    /* fallthrough */
  }
  if (!file) return manual("(no file)", "No file received. Enter the terms manually.");
  const filename = file.name || "contract.pdf";
  if (file.size > MAX_BYTES) return manual(filename, "File is larger than 4 MB. Enter the terms manually.");

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.subarray(0, 5).toString() !== "%PDF-") {
    return manual(filename, "That file isn't a PDF. Enter the terms manually.");
  }

  const text = await pdfText(buf);
  const path: ExtractResult["path"] = text.length >= MIN_TEXT_CHARS ? "text" : "vision";

  try {
    let ex =
      path === "text"
        ? await extractTerms({ kind: "text", text })
        : await extractTerms({ kind: "pdf", base64: buf.toString("base64") });
    if (!ex || ex.terms.length === 0) {
      return manual(filename, "We couldn't read billing terms from this contract. Enter them manually.", path);
    }
    if (path === "text") ex = verifyQuotes(ex, text);
    return NextResponse.json<ExtractResult>({
      id, filename, path, status: "ok", customer: ex.customer, terms: ex.terms, elapsed_ms: Date.now() - started,
      text_chars: text.length, text_error: lastTextError,
    });
  } catch (err) {
    console.error("extraction failed:", err instanceof Error ? err.message : "unknown");
    return manual(filename, "Automatic extraction failed. Enter the terms manually.", path);
  }
}
