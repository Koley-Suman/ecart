import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import type { CartItem } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { items?: CartItem[]; shippingFee?: number };
    const items = body.items ?? [];

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;

    // Graceful demo mode when Stripe credentials are not supplied
    if (!secretKey || secretKey.includes("your_secret_key")) {
      return NextResponse.json({
        demo: true,
        message: "STRIPE_SECRET_KEY not configured; proceeding with instant demo order.",
      });
    }

    const stripe = new Stripe(secretKey);

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.shortName || item.name,
          images: item.imageUrl.startsWith("http") ? [item.imageUrl] : undefined,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: Math.max(1, item.quantity),
    }));

    if (body.shippingFee && body.shippingFee > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: "Express Shipping" },
          unit_amount: Math.round(body.shippingFee * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: lineItems,
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/cancel`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("Stripe checkout session error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
