import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function stripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    client = new Stripe(key);
  }
  return client;
}

export function baseUrl(): string {
  return (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Tag on every object we create, so we never act on other teams' objects in the shared sandbox. */
export const APP_TAG = "dkp-clausebill";

let accountId: string | null = null;
export async function dashBase(): Promise<string> {
  if (!accountId) {
    try {
      accountId = (await stripe().accounts.retrieveCurrent()).id;
    } catch {
      accountId = "";
    }
  }
  return accountId ? `https://dashboard.stripe.com/${accountId}/test` : "https://dashboard.stripe.com/test";
}
