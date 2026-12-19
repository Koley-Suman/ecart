"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Heart, ShieldCheck, ShoppingBag, Star, Truck } from "lucide-react";
import { useStore } from "@/context/store-context";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatPrice, getDiscountPercent } from "@/lib/utils";

export function QuickViewModal() {
  const {
    quickViewProduct: product,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name || "");
      setSelectedSize(product.sizes?.[0] || "");
    }
  }, [product]);

  if (!product) return null;

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const wishlisted = isInWishlist(product.id);

  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => !open && setQuickViewProduct(null)}>
      <DialogContent className="max-w-3xl overflow-hidden p-0">
        <div className="grid md:grid-cols-2">
          {/* Image */}
          <div className="relative flex items-center justify-center bg-zinc-100 p-8 dark:bg-zinc-900 md:min-h-[420px]">
            <div
              className={cn(
                "flex h-full w-full items-center justify-center rounded-2xl p-4",
                product.imageUrl.startsWith("http") && "bg-white shadow-sm dark:bg-zinc-100"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.imageUrl}
                alt={product.shortName}
                className={cn(
                  "max-h-72 w-full object-contain drop-shadow-lg transition-transform duration-500 hover:scale-105",
                  product.imageUrl.startsWith("http") && "mix-blend-multiply"
                )}
              />
            </div>
            {product.badge && (
              <Badge className="absolute left-4 top-4">{product.badge}</Badge>
            )}
          </div>

          {/* Content */}
          <div className="flex flex-col justify-between p-6 md:p-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <span>{product.brand}</span>
                <span>·</span>
                <span>{product.category}</span>
              </div>

              <DialogTitle className="mt-1.5 text-xl font-bold leading-snug">
                {product.shortName}
              </DialogTitle>

              <div className="mt-2 flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-400">
                  <Star className="h-3 w-3 fill-current" />
                  {product.rating}
                </span>
                <span className="text-muted-foreground">
                  {product.reviewCount.toLocaleString()} verified reviews
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-bold">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                {discount > 0 && <Badge variant="success">Save {discount}%</Badge>}
              </div>

              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>

              {/* Color Swatches */}
              {product.colors.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold">
                    Finish: <span className="font-normal text-muted-foreground">{selectedColor}</span>
                  </p>
                  <div className="flex gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full border border-black/15 transition-transform dark:border-white/25",
                          selectedColor === c.name && "ring-2 ring-brand ring-offset-2 ring-offset-background"
                        )}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      >
                        {selectedColor === c.name && (
                          <Check className="h-3.5 w-3.5 text-white mix-blend-difference" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Picker */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold">Size / Variant</p>
                  <div className="flex flex-wrap gap-1.5">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                          selectedSize === size
                            ? "border-brand bg-brand/10 text-brand"
                            : "hover:border-foreground/40"
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex gap-2">
                <Button
                  variant="brand"
                  className="flex-1"
                  onClick={() => {
                    addToCart(product, {
                      color: selectedColor,
                      size: selectedSize || undefined,
                      openDrawer: true,
                    });
                    setQuickViewProduct(null);
                  }}
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Wishlist"
                >
                  <Heart className={cn("h-4 w-4", wishlisted && "fill-rose-500 text-rose-500")} />
                </Button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-brand" /> {product.deliveryDays}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> {product.warranty}
                </span>
              </div>

              <Link
                href={`/products/${product.id}`}
                onClick={() => setQuickViewProduct(null)}
                className="flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-brand hover:underline"
              >
                View Full Specifications & Reviews <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
