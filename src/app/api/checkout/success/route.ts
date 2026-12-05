import { NextRequest, NextResponse } from "next/server";
import { stripe, baseUrl, APP_TAG } from "@/lib/stripe";
import { isCustomerActive, SESSION_COOKIE } from "@/lib/session";

/**
 * Checkout redirects here. The redirect alone grants nothing: we only set the
 * session cookie once the webhook has marked the customer active in Stripe.
 */
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id") || "";
  if (!sessionId.startsWith("cs_")) return NextResponse.redirect(`${baseUrl()}/`, 303);

  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id;
    if (session.metadata?.app !== APP_TAG || !customerId) {
      return NextResponse.redirect(`${baseUrl()}/`, 303);
    }
    if (!(await isCustomerActive(customerId))) {
      // Webhook hasn't landed yet — wait page polls back here.
      return NextResponse.redirect(
        `${baseUrl()}/activating?session_id=${encodeURIComponent(sessionId)}`,
        303,
      );
    }
    const res = NextResponse.redirect(`${baseUrl()}/upload`, 303);
    res.cookies.set(SESSION_COOKIE, customerId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("success callback failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.redirect(`${baseUrl()}/?error=activation`, 303);
  }
}
