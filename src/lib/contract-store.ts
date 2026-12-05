// Client-side store for the extraction result. Serverless instances don't share
// memory, so the browser holds the contract between upload → review → approve.
import type { ExtractResult } from "./terms";

const key = (id: string) => `cb:contract:${id}`;

export function saveContract(r: ExtractResult) {
  try {
    sessionStorage.setItem(key(r.id), JSON.stringify(r));
  } catch {
    /* storage full/disabled — review page shows empty state */
  }
}

export function loadContract(id: string): ExtractResult | null {
  try {
    const raw = sessionStorage.getItem(key(id));
    return raw ? (JSON.parse(raw) as ExtractResult) : null;
  } catch {
    return null;
  }
}
