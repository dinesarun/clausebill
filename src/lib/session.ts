import "server-only";
import { cookies } from "next/headers";
import { stripe } from "./stripe";

export const SESSION_COOKIE = "cb_customer";
export const ACTIVE_FLAG = "clausebill_active";

/** Is this Stripe customer activated by our webhook? (Stripe is the store — no DB.) */
export async function isCustomerActive(customerId: string): Promise<boolean> {
  try {
    const c = await stripe().customers.retrieve(customerId);
    return !c.deleted && c.metadata?.[ACTIVE_FLAG] === "true";
  } catch {
    return false;
  }
}

/** Customer id of the logged-in user, or null. Never throws. */
export async function getActiveCustomerId(): Promise<string | null> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id || !id.startsWith("cus_")) return null;
  return (await isCustomerActive(id)) ? id : null;
}

export type AccountSummary = {
  customerId: string;
  customerName: string;
  activationEvent: string | null;
  subscriptionId: string | null;
  dashboard: string;
};

/** What Stripe knows about the logged-in ClauseBill user (for the Stripe panel). Never throws. */
export async function getAccountSummary(customerId: string): Promise<AccountSummary | null> {
  try {
    const { dashBase } = await import("./stripe");
    const [c, base] = await Promise.all([stripe().customers.retrieve(customerId), dashBase()]);
    if (c.deleted) return null;
    return {
      customerId,
      customerName: c.name ?? customerId,
      activationEvent: c.metadata?.clausebill_activation_event || null,
      subscriptionId: c.metadata?.clausebill_subscription || null,
      dashboard: base,
    };
  } catch {
    return null;
  }
}
