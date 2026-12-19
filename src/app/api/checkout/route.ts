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

type PaymentPreference = "auto" | "card" | "link";

const isValidStripeSecret = (key?: string) =>
  Boolean(key && (key.startsWith("sk_") || key.startsWith("rk_")));

export async function GET() {
  const secretKey = process.env.STRIPE_SECRET_KEY || "";
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
  const isValidSecret = isValidStripeSecret(secretKey);
  const isValidPublishable = publishableKey.startsWith("pk_");

  return NextResponse.json({
    stripeReady: isValidSecret,
    publishableConfigured: isValidPublishable,
    mode: !isValidSecret
      ? "demo"
      : secretKey.includes("_test_")
      ? "test"
      : "live",
    needsSecretKeyFix: Boolean(secretKey && !isValidSecret),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      items?: CheckoutItemInput[];
      shippingMethod?: keyof typeof SHIPPING_FEES;
      promoCode?: string;
      customerEmail?: string;
      paymentPreference?: PaymentPreference;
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

    const taxable = Math.max(0, subtotal - discountAmount);
    const taxCents = Math.round(taxable * 0.08 * 100);

    const secretKey = process.env.STRIPE_SECRET_KEY;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;

    if (!isValidStripeSecret(secretKey) || !secretKey) {
      const hint = secretKey?.startsWith("whsec_")
        ? "STRIPE_SECRET_KEY in .env.local is set to a webhook secret (whsec_...). Replace it with your Stripe Secret Key (sk_test_...) from Stripe Dashboard -> Developers -> API keys and restart the server."
        : "STRIPE_SECRET_KEY (sk_test_...) is not set in .env.local. Add your Stripe test secret key and restart the server, or use Instant Demo Order.";
      return NextResponse.json({ error: hint, needsSecretKeyFix: true }, { status: 400 });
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

    if (taxCents > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: "Estimated Tax (8%)" },
          unit_amount: taxCents,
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

    const preference = body.paymentPreference ?? "auto";
    const paymentMethodsParam: Stripe.Checkout.SessionCreateParams.PaymentMethodType[] | undefined =
      preference === "card"
        ? ["card"]
        : preference === "link"
        ? ["link", "card"]
        : undefined; // Omitting enables Stripe automatic payment methods (Card, Link, Apple Pay, Google Pay)

    const baseSessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      line_items: lineItems,
      ...(body.customerEmail ? { customer_email: body.customerEmail } : {}),
      ...(coupon
        ? { discounts: [{ coupon: coupon.id }] }
        : { allow_promotion_codes: true }),
      billing_address_collection: "auto",
      phone_number_collection: { enabled: true },
      metadata: {
        source: "ecart_nextjs",
        shippingMethod,
        promoCode: promo?.code || "",
      },
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/cancel`,
    };

    let session: Stripe.Checkout.Session;
    try {
      session = await stripe.checkout.sessions.create({
        ...baseSessionParams,
        ...(paymentMethodsParam ? { payment_method_types: paymentMethodsParam } : {}),
      });
    } catch (pmErr) {
      // Fallback to dynamic payment methods if e.g. Link is not yet toggled on in Dashboard
      if (paymentMethodsParam && preference === "link") {
        session = await stripe.checkout.sessions.create(baseSessionParams);
      } else {
        throw pmErr;
      }
    }

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe returned a session without a checkout URL." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
      livemode: session.livemode,
    });
  } catch (err) {
    console.error("Stripe checkout session error:", err);
    const message =
      err instanceof Stripe.errors.StripeError
        ? err.message
        : "Failed to create Stripe checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
