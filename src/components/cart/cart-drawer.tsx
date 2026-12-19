"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useStore } from "@/context/store-context";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 75;

export function CartDrawer() {
  const {
    cart,
    cartCount,
    subtotal,
    discount,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const estimatedTotal = Math.max(0, subtotal - discount);

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent side="right" className="flex flex-col p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-brand" />
            Your Shopping Bag
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">
              {cartCount}
            </span>
          </SheetTitle>
          <SheetDescription>
            {cart.length === 0
              ? "Explore our flagship tech and apparel collections."
              : "Review items or proceed to express checkout."}
          </SheetDescription>
        </SheetHeader>

        {/* Free shipping progress indicator */}
        {cart.length > 0 && (
          <div className="border-b bg-muted/40 px-6 py-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Truck className="h-3.5 w-3.5 text-brand" />
                {remaining === 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    You unlocked complimentary express shipping!
                  </span>
                ) : (
                  <span>
                    Add <strong>{formatPrice(remaining)}</strong> for free express shipping
                  </span>
                )}
              </span>
              <span className="text-muted-foreground">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">Your bag is empty</h3>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Discover studio-grade audio, flagship smartphones, and elevated essentials.
              </p>
              <Button
                variant="brand"
                className="mt-6"
                onClick={() => setIsCartOpen(false)}
                asChild
              >
                <Link href="/shop">
                  Browse Collection <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y">
              {cart.map((item) => {
                const key = `${item.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`;
                return (
                  <li key={key} className="flex gap-4 py-4">
                    <Link
                      href={`/products/${item.id}`}
                      onClick={() => setIsCartOpen(false)}
                      className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted/50 p-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.shortName}
                        className="h-full w-full object-contain"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.id}`}
                            onClick={() => setIsCartOpen(false)}
                            className="line-clamp-1 text-sm font-semibold hover:text-brand"
                          >
                            {item.shortName}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {[item.brand, item.selectedColor, item.selectedSize]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.id, item.selectedColor, item.selectedSize)
                          }
                          aria-label="Remove item"
                          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border bg-background">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, -1, item.selectedColor, item.selectedSize)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-l-lg hover:bg-muted"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, 1, item.selectedColor, item.selectedSize)
                            }
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-r-lg hover:bg-muted"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-display text-sm font-bold">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                          {item.quantity > 1 && (
                            <p className="text-[10px] text-muted-foreground">
                              {formatPrice(item.price)} each
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer totals */}
        {cart.length > 0 && (
          <div className="border-t bg-card px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Promo Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{remaining === 0 ? "Free" : "Calculated at checkout"}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-display text-base font-bold">
                <span>Estimated Total</span>
                <span>{formatPrice(estimatedTotal)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Button variant="outline" asChild onClick={() => setIsCartOpen(false)}>
                <Link href="/cart">View Bag</Link>
              </Button>
              <Button variant="brand" asChild onClick={() => setIsCartOpen(false)}>
                <Link href="/checkout">
                  Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
