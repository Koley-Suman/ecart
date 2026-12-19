"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  Lock,
  Minus,
  Plus,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { getProductById, PROMO_CODES } from "@/data/catalog";
import { LottiePlayer } from "@/components/common/lottie-player";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 75;

export default function CartPage() {
  const {
    cart,
    subtotal,
    discount,
    appliedPromo,
    updateQuantity,
    removeFromCart,
    toggleWishlist,
    applyPromoCode,
    removePromoCode,
  } = useStore();
  const [promoInput, setPromoInput] = useState("");

  const shippingFee =
    appliedPromo?.type === "shipping" || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 12;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Number((taxable * 0.08).toFixed(2));
  const total = Number((taxable + shippingFee + tax).toFixed(2));
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const ok = applyPromoCode(promoInput);
    if (ok) setPromoInput("");
  };

  if (cart.length === 0) {
    return (
      <div className="container flex flex-col items-center justify-center py-20 text-center">
        <div className="h-64 w-64">
          <LottiePlayer src="/Animation_empty_cart.json" loop className="h-full w-full" />
        </div>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Your shopping bag is empty</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Looks like you haven&apos;t added anything yet. Explore our latest flagship gear and
          curated apparel collections.
        </p>
        <div className="mt-7 flex gap-3">
          <Button variant="brand" size="lg" asChild className="rounded-full">
            <Link href="/shop">
              Start Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild className="rounded-full">
            <Link href="/wishlist">View Wishlist</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10 lg:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Shopping Bag
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {cart.reduce((a, b) => a + b.quantity, 0)} items ready for express dispatch
          </p>
        </div>
        <Link href="/shop" className="text-sm font-medium text-brand hover:underline">
          ← Continue Shopping
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Items */}
        <div className="space-y-4 lg:col-span-8">
          {/* Free Shipping Banner */}
          <div className="rounded-2xl border bg-card p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-medium">
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-brand" />
                {remaining === 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Awesome! Your order qualifies for Free Express Shipping.
                  </span>
                ) : (
                  <span>
                    Add <strong>{formatPrice(remaining)}</strong> more for Free Express Shipping
                  </span>
                )}
              </span>
              <span className="text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {cart.map((item) => {
            const key = `${item.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`;
            const fullProduct = getProductById(item.id);
            return (
              <div
                key={key}
                className="flex flex-col gap-5 rounded-2xl border bg-card p-5 transition-shadow hover:shadow-md sm:flex-row"
              >
                <Link
                  href={`/products/${item.id}`}
                  className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted/60 p-3 sm:w-32"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.shortName}
                    className="h-full w-full object-contain"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {item.brand} · {item.category}
                      </p>
                      <Link
                        href={`/products/${item.id}`}
                        className="mt-0.5 block font-display text-base font-bold hover:text-brand"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {item.selectedColor && (
                          <span className="rounded-md bg-muted px-2 py-0.5">
                            Color: {item.selectedColor}
                          </span>
                        )}
                        {item.selectedSize && (
                          <span className="rounded-md bg-muted px-2 py-0.5">
                            Size: {item.selectedSize}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-display text-xl font-extrabold">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      {item.originalPrice > item.price && (
                        <p className="text-xs text-muted-foreground line-through">
                          {formatPrice(item.originalPrice * item.quantity)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="inline-flex items-center rounded-xl border bg-background">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, -1, item.selectedColor, item.selectedSize)
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-l-xl hover:bg-muted"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-9 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, 1, item.selectedColor, item.selectedSize)
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-r-xl hover:bg-muted"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {fullProduct && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            toggleWishlist(fullProduct);
                            removeFromCart(item.id, item.selectedColor, item.selectedSize);
                          }}
                        >
                          <Heart className="h-3.5 w-3.5" /> Move to Wishlist
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() =>
                          removeFromCart(item.id, item.selectedColor, item.selectedSize)
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Summary Rail */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold">Order Summary</h2>

            {/* Promo Input */}
            <form onSubmit={handlePromo} className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. ECART10)"
                  className="h-9 text-xs uppercase"
                />
                <Button type="submit" variant="outline" size="sm">
                  Apply
                </Button>
              </div>
              {appliedPromo ? (
                <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Tag className="h-3.5 w-3.5" /> {appliedPromo.code} applied
                  </span>
                  <button type="button" onClick={removePromoCode}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PROMO_CODES.map((p) => (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => applyPromoCode(p.code)}
                      className="rounded-md border border-dashed px-2 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground transition-colors hover:border-brand hover:text-brand"
                    >
                      {p.code}
                    </button>
                  ))}
                </div>
              )}
            </form>

            <Separator />

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Promo Savings</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Express Shipping</span>
                <span className="font-medium">
                  {shippingFee === 0 ? (
                    <Badge variant="success">FREE</Badge>
                  ) : (
                    formatPrice(shippingFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimated Tax (8%)</span>
                <span className="font-medium">{formatPrice(tax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-display text-xl font-extrabold">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Button variant="brand" size="lg" asChild className="w-full">
              <Link href="/checkout">
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Lock className="h-3.5 w-3.5 text-emerald-500" />
              Encrypted 256-bit Stripe payment infrastructure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
