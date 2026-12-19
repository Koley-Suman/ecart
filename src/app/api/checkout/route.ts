import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { PROMO_CODES, getProductById } from "@/data/catalog";

interface CheckoutItemInput {
  id: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

const SHIPPING_FEES = {
  standard: 0,
  express: 12,
  overnight: 24,
} as const;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      items?: CheckoutItemInput[];
      shippingMethod?: keyof typeof SHIPPING_FEES;
      promoCode?: string;
    };

    const rawItems = body.items ?? [];
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Recompute authoritative line items from server catalog (prevents client price tampering)
    const verifiedItems = [];
    for (const entry of rawItems) {
      const product = getProductById(entry.id);
      if (!product) {
        return NextResponse.json(
          { error: `Invalid product ID: ${String(entry.id)}` },
          { status: 400 }
        );
      }
      const quantity = Math.floor(Number(entry.quantity));
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > product.stock) {
        return NextResponse.json(
          { error: `Invalid quantity for ${product.shortName}` },
          { status: 400 }
        );
      }
      verifiedItems.push({ product, quantity, entry });
    }

    const subtotal = verifiedItems.reduce(
      (sum, { product, quantity }) => sum + product.price * quantity,
      0
    );

    const shippingMethod =
      body.shippingMethod && body.shippingMethod in SHIPPING_FEES
        ? body.shippingMethod
        : "express";

    const normalizedCode = body.promoCode?.trim().toUpperCase();
    const promo = normalizedCode
      ? PROMO_CODES.find((p) => p.code === normalizedCode && subtotal >= p.minSubtotal)
      : undefined;

    let discountAmount = 0;
    if (promo?.type === "percent") {
      discountAmount = Math.round((subtotal * promo.value) / 100);
    } else if (promo?.type === "fixed") {
      discountAmount = Math.min(subtotal, promo.value);
    }

    const baseShipping = SHIPPING_FEES[shippingMethod];
    const effectiveShipping =
      promo?.type === "shipping" || (shippingMethod === "express" && subtotal >= 75)
        ? 0
        : baseShipping;

    const secretKey = process.env.STRIPE_SECRET_KEY;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;

    // Graceful demo mode when Stripe secret key (sk_...) is not supplied
    if (!secretKey || !secretKey.startsWith("sk_")) {
      return NextResponse.json({
        demo: true,
        message: "STRIPE_SECRET_KEY (sk_...) not configured; proceeding with instant demo order.",
      });
    }

    const stripe = new Stripe(secretKey);

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = verifiedItems.map(
      ({ product, quantity, entry }) => {
        const variantLabel = [entry.selectedColor, entry.selectedSize]
          .filter(Boolean)
          .join(" · ");
        return {
          price_data: {
            currency: "usd",
            product_data: {
              name: variantLabel ? `${product.shortName} (${variantLabel})` : product.shortName,
              images: product.imageUrl.startsWith("http") ? [product.imageUrl] : undefined,
            },
            unit_amount: Math.round(product.price * 100),
          },
          quantity,
        };
      }
    );

    if (effectiveShipping > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: `Shipping (${shippingMethod})` },
          unit_amount: Math.round(effectiveShipping * 100),
        },
        quantity: 1,
      });
    }

    const coupon =
      discountAmount > 0
        ? await stripe.coupons.create({
            amount_off: Math.round(discountAmount * 100),
            currency: "usd",
            duration: "once",
            name: promo?.code || "Promo Discount",
          })
        : null;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: lineItems,
      ...(coupon ? { discounts: [{ coupon: coupon.id }] } : {}),
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/cancel`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("Stripe checkout session error:", err);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
