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
