import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id")?.trim() || "";
  if (!sessionId || !sessionId.startsWith("cs_")) {
    return NextResponse.json({ error: "Invalid session_id" }, { status: 400 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey || (!secretKey.startsWith("sk_") && !secretKey.startsWith("rk_"))) {
    return NextResponse.json(
      { error: "Stripe secret key is not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    });

    const paymentIntent =
      session.payment_intent && typeof session.payment_intent !== "string"
        ? session.payment_intent
        : null;

    return NextResponse.json({
      verified: session.payment_status === "paid",
      sessionId: session.id,
      livemode: session.livemode,
      paymentStatus: session.payment_status,
      amountTotal: (session.amount_total ?? 0) / 100,
      currency: (session.currency || "usd").toUpperCase(),
      customerEmail: session.customer_details?.email || session.customer_email || null,
      customerName: session.customer_details?.name || null,
      paymentMethodTypes: paymentIntent?.payment_method_types ?? session.payment_method_types,
    });
  } catch (err) {
    console.error("Stripe session verification error:", err);
    return NextResponse.json(
      { error: "Unable to verify Stripe checkout session" },
      { status: 500 }
    );
  }
}
