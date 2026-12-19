"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { STORAGE_KEYS } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn, formatPrice } from "@/lib/utils";
import { toast } from "sonner";

const SHIPPING_OPTIONS = [
  {
    id: "standard" as const,
    label: "Standard Ground",
    eta: "4–6 business days",
    fee: 0,
  },
  {
    id: "express" as const,
    label: "Express Priority",
    eta: "2–3 business days",
    fee: 12,
  },
  {
    id: "overnight" as const,
    label: "Overnight Air",
    eta: "Next business day",
    fee: 24,
  },
];

type StripePreference = "auto" | "card" | "link";

interface StripeStatus {
  stripeReady: boolean;
  publishableConfigured: boolean;
  mode: "test" | "live" | "demo";
  needsSecretKeyFix: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, subtotal, discount, appliedPromo, placeOrder } = useStore();
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express" | "overnight">(
    "express"
  );
  const [paymentMode, setPaymentMode] = useState<"stripe" | "demo">("stripe");
  const [stripePref, setStripePref] = useState<StripePreference>("auto");
  const [stripeStatus, setStripeStatus] = useState<StripeStatus | null>(null);
  const [processing, setProcessing] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.displayName || "",
    email: user?.email || "",
    phone: "",
    address: "",
    apartment: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  });

  useEffect(() => {
    fetch("/api/checkout")
      .then((r) => r.json())
      .then((data: StripeStatus) => setStripeStatus(data))
      .catch(() => {});
  }, []);

  const selectedShipping = SHIPPING_OPTIONS.find((s) => s.id === shippingMethod)!;
  const effectiveShipping =
    appliedPromo?.type === "shipping" || (shippingMethod === "express" && subtotal >= 75)
      ? 0
      : selectedShipping.fee;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Number((taxable * 0.08).toFixed(2));
  const total = Number((taxable + effectiveShipping + tax).toFixed(2));

  const update = (field: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.email || !form.address || !form.city || !form.postalCode) {
      toast.error("Please complete all required shipping fields.");
      return;
    }

    setProcessing(true);
    try {
      if (paymentMode === "stripe") {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cart.map((item) => ({
              id: item.id,
              quantity: item.quantity,
              selectedColor: item.selectedColor,
              selectedSize: item.selectedSize,
            })),
            shippingMethod,
            promoCode: appliedPromo?.code,
            customerEmail: form.email,
            paymentPreference: stripePref,
          }),
        });
        const data = (await res.json()) as {
          url?: string;
          sessionId?: string;
          demo?: boolean;
          error?: string;
        };

        if (!res.ok || !data.url) {
          throw new Error(
            data.error || "Unable to launch Stripe Checkout. Verify STRIPE_SECRET_KEY in .env.local."
          );
        }

        // Persist checkout context so /success can verify & record the order after Stripe redirect
        try {
          window.sessionStorage.setItem(
            STORAGE_KEYS.pendingStripeOrder,
            JSON.stringify({
              sessionId: data.sessionId,
              shippingAddress: form,
              shippingMethod,
              shippingFee: effectiveShipping,
              paymentMethod:
                stripePref === "link"
                  ? "Stripe Link"
                  : stripePref === "card"
                  ? "Stripe Card"
                  : "Stripe Checkout",
              items: cart,
              subtotal,
              discount,
              promoCode: appliedPromo?.code,
            })
          );
        } catch {
          // ignore storage errors
        }
        window.location.assign(data.url);
        return;
      }

      const order = await placeOrder({
        shippingAddress: form,
        shippingMethod,
        shippingFee: effectiveShipping,
        paymentMethod: "Demo Instant Checkout",
      });
      router.push(`/success?orderId=${encodeURIComponent(order.id)}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to complete checkout right now.");
    } finally {
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container py-20 text-center">
        <h1 className="font-display text-3xl font-extrabold">Your bag is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add items to your bag before proceeding to checkout.
        </p>
        <Button variant="brand" className="mt-6 rounded-full" asChild>
          <Link href="/shop">Explore Catalog</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10 lg:py-14">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Badge variant="outline" className="mb-2">
            <Lock className="h-3 w-3 text-emerald-500" /> Secure Checkout
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Complete Your Order
          </h1>
        </div>
        <Link
          href="/cart"
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          ← Edit Bag
        </Link>
      </div>

      <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Step 1: Contact & Shipping */}
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs text-white">
                  1
                </span>
                Shipping Destination
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() =>
                  setForm({
                    fullName: user?.displayName || "Alex Rivera",
                    email: user?.email || "alex.rivera@ecart.dev",
                    phone: "+1 (415) 555-0192",
                    address: "742 Market Street",
                    apartment: "Suite 4B",
                    city: "Austin",
                    state: "TX",
                    postalCode: "78701",
                    country: "United States",
                  })
                }
              >
                Fill Sample Address
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  required
                  value={form.fullName}
                  onChange={(e) => update("fullName", e.target.value)}
                  placeholder="Alex Rivera"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="alex@company.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+1 (415) 555-0192"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address">Street Address *</Label>
                <Input
                  id="address"
                  required
                  value={form.address}
                  onChange={(e) => update("address", e.target.value)}
                  placeholder="742 Market Street"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apartment">Apt / Suite (Optional)</Label>
                <Input
                  id="apartment"
                  value={form.apartment}
                  onChange={(e) => update("apartment", e.target.value)}
                  placeholder="Suite 4B"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  required
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  placeholder="San Francisco"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="state">State / Region</Label>
                <Input
                  id="state"
                  value={form.state}
                  onChange={(e) => update("state", e.target.value)}
                  placeholder="CA"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="postalCode">ZIP / Postal Code *</Label>
                <Input
                  id="postalCode"
                  required
                  value={form.postalCode}
                  onChange={(e) => update("postalCode", e.target.value)}
                  placeholder="94102"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Shipping Method */}
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2.5 font-display text-lg font-bold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs text-white">
                2
              </span>
              Delivery Speed
            </h2>
            <div className="space-y-2.5">
              {SHIPPING_OPTIONS.map((opt) => {
                const isFree =
                  opt.fee === 0 ||
                  appliedPromo?.type === "shipping" ||
                  (opt.id === "express" && subtotal >= 75);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShippingMethod(opt.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all",
                      shippingMethod === opt.id
                        ? "border-brand bg-brand/5 ring-2 ring-brand/20"
                        : "hover:border-foreground/30"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Truck className="h-4.5 w-4.5 text-brand" />
                      <div>
                        <p className="text-sm font-semibold">{opt.label}</p>
                        <p className="text-xs text-muted-foreground">{opt.eta}</p>
                      </div>
                    </div>
                    <span className="font-display text-sm font-bold">
                      {isFree ? (
                        <Badge variant="success">FREE</Badge>
                      ) : (
                        formatPrice(opt.fee)
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Payment Mode (Stripe Test Mode + Card/Link/Wallets + Demo) */}
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs text-white">
                  3
                </span>
                Payment Method
              </h2>
              {stripeStatus && (
                <Badge
                  variant={stripeStatus.stripeReady ? "success" : "warning"}
                  className="text-[11px]"
                >
                  {stripeStatus.mode === "test"
                    ? "Stripe Test Mode Ready"
                    : stripeStatus.mode === "live"
                    ? "Stripe Live Mode"
                    : "Demo Mode Active"}
                </Badge>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMode("stripe")}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
                  paymentMode === "stripe"
                    ? "border-brand bg-brand/5 ring-2 ring-brand/20"
                    : "hover:border-foreground/30"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <CreditCard className="h-5 w-5 text-brand" />
                  {paymentMode === "stripe" && <CheckCircle2 className="h-4 w-4 text-brand" />}
                </div>
                <p className="text-sm font-bold">Stripe Hosted Checkout</p>
                <p className="text-xs text-muted-foreground">
                  Pay via Card, Stripe Link, Apple Pay, or Google Pay
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode("demo")}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
                  paymentMode === "demo"
                    ? "border-brand bg-brand/5 ring-2 ring-brand/20"
                    : "hover:border-foreground/30"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  {paymentMode === "demo" && <CheckCircle2 className="h-4 w-4 text-brand" />}
                </div>
                <p className="text-sm font-bold">Instant Demo Order</p>
                <p className="text-xs text-muted-foreground">
                  Skip Stripe redirect & test order tracking instantly
                </p>
              </button>
            </div>

            {/* Stripe Test Mode Method Selector + Card Helper */}
            {paymentMode === "stripe" && (
              <div className="mt-4 space-y-4 rounded-xl border bg-muted/35 p-4">
                <div>
                  <p className="mb-2 text-xs font-semibold text-foreground">
                    Choose Stripe Checkout Payment Flow
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "auto" as const, label: "All Methods", sub: "Card, Link, Pay", icon: Wallet },
                      { id: "card" as const, label: "Card Only", sub: "Visa / MC / Amex", icon: CreditCard },
                      { id: "link" as const, label: "Stripe Link", sub: "1-Click Express", icon: Sparkles },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStripePref(opt.id)}
                          className={cn(
                            "flex flex-col items-start rounded-lg border bg-background p-2.5 text-left transition-all",
                            stripePref === opt.id
                              ? "border-brand ring-1 ring-brand"
                              : "hover:border-foreground/30"
                          )}
                        >
                          <Icon className="mb-1 h-3.5 w-3.5 text-brand" />
                          <span className="text-xs font-semibold">{opt.label}</span>
                          <span className="text-[10px] text-muted-foreground">{opt.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {stripeStatus && !stripeStatus.stripeReady ? (
                  <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">Stripe Secret Key required for redirect</p>
                      <p className="mt-0.5 opacity-90">
                        Add your <code>sk_test_...</code> Secret Key from{" "}
                        <strong>Stripe Dashboard → Developers → API keys</strong> into{" "}
                        <code>STRIPE_SECRET_KEY</code> in <code>.env.local</code> and restart{" "}
                        <code>npm run dev</code> to redirect to Stripe&apos;s payment page. Or
                        switch to <strong>Instant Demo Order</strong> to test without keys.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 rounded-lg border bg-background/80 p-3 text-xs text-muted-foreground">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">Stripe Test Mode Reference</p>
                      <p>
                        Card: <code className="font-mono text-foreground">4242 4242 4242 4242</code>{" "}
                        · Future expiry (<code className="font-mono text-foreground">12/28</code>) ·
                        CVC <code className="font-mono text-foreground">424</code>
                      </p>
                      <p>
                        Link Test: enter any email &amp; OTP{" "}
                        <code className="font-mono text-foreground">000000</code> on Stripe Link.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold">Order Review</h2>
            <ul className="my-5 max-h-72 divide-y overflow-y-auto pr-1">
              {cart.map((item) => (
                <li
                  key={`${item.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border bg-white p-1.5 dark:bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.shortName}
                      className={cn(
                        "h-full w-full object-contain",
                        item.imageUrl.startsWith("http") && "mix-blend-multiply"
                      )}
                    />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.shortName}</p>
                    <p className="text-xs text-muted-foreground">
                      {[item.selectedColor, item.selectedSize].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="font-display text-sm font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <Separator className="my-4" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="text-foreground">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount ({appliedPromo?.code})</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping ({selectedShipping.label})</span>
                <span className="text-foreground">
                  {effectiveShipping === 0 ? "Free" : formatPrice(effectiveShipping)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated Tax (8%)</span>
                <span className="text-foreground">{formatPrice(tax)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-display text-2xl font-extrabold">
                <span>Total Due</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Button
              type="submit"
              variant="brand"
              size="xl"
              disabled={processing}
              className="mt-6 w-full"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />{" "}
                  {paymentMode === "stripe" ? "Redirecting to Stripe..." : "Placing Order..."}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />{" "}
                  {paymentMode === "stripe"
                    ? `Pay ${formatPrice(total)} via Stripe`
                    : `Place Demo Order · ${formatPrice(total)}`}
                </>
              )}
            </Button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Buyer Protection &amp; 30-day free returns included
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
