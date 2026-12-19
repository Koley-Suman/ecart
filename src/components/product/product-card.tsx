"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/store-context";
import { cn, formatPrice, getDiscountPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: Product;
  variant?: "grid" | "list";
}

export function ProductCard({ product, variant = "grid" }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name);
  const wishlisted = isInWishlist(product.id);
  const discountPct = getDiscountPercent(product.price, product.originalPrice);

  const badgeVariant =
    product.badge === "Flash Deal"
      ? "destructive"
      : product.badge === "New Arrival"
      ? "brand"
      : product.badge === "Best Seller"
      ? "default"
      : product.badge === "Staff Pick"
      ? "success"
      : "warning";

  if (variant === "list") {
    return (
      <div className="group flex flex-col gap-5 rounded-2xl border bg-card p-4 transition-all duration-300 hover:border-brand/30 hover:shadow-lg sm:flex-row sm:items-center">
        <Link
          href={`/products/${product.id}`}
          className={cn(
            "relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl p-4 sm:w-48",
            product.imageUrl.startsWith("http")
              ? "bg-white dark:bg-zinc-100"
              : "bg-zinc-100 dark:bg-zinc-900"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.name}
            className={cn(
              "h-full w-full object-contain transition-transform duration-500 group-hover:scale-105",
              product.imageUrl.startsWith("http") && "mix-blend-multiply"
            )}
          />
          {product.badge && (
            <Badge variant={badgeVariant} className="absolute left-2.5 top-2.5">
              {product.badge}
            </Badge>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {product.brand} · {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {product.rating}
                <span className="text-muted-foreground">({product.reviewCount})</span>
              </span>
            </div>
            <Link href={`/products/${product.id}`}>
              <h3 className="mt-1 font-display text-lg font-semibold leading-snug transition-colors group-hover:text-brand">
                {product.name}
              </h3>
            </Link>
            <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
              {product.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-bold">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {discountPct > 0 && (
                <Badge variant="success">{discountPct}% OFF</Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={cn(
                    "h-4 w-4 transition-colors",
                    wishlisted && "fill-rose-500 text-rose-500"
                  )}
                />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuickViewProduct(product)}
              >
                <Eye className="h-3.5 w-3.5" /> Quick View
              </Button>
              <Button
                variant="brand"
                size="sm"
                onClick={() => addToCart(product, { color: selectedColor, openDrawer: true })}
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-black/40">
      {/* Image Stage (Studio-clean in both Light & Dark modes) */}
      <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-gradient-to-b from-zinc-100 to-zinc-200/70 p-6 dark:from-zinc-900 dark:to-zinc-800/80">
        <Link
          href={`/products/${product.id}`}
          className={cn(
            "flex h-full w-full items-center justify-center rounded-xl transition-all duration-300",
            product.imageUrl.startsWith("http") && "bg-white p-3 shadow-sm dark:bg-zinc-100"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.shortName}
            loading="lazy"
            className={cn(
              "h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-110",
              product.imageUrl.startsWith("http") && "mix-blend-multiply"
            )}
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.badge && <Badge variant={badgeVariant}>{product.badge}</Badge>}
          {discountPct >= 20 && (
            <span className="inline-flex w-fit rounded-full bg-zinc-950/90 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-white/90 dark:text-zinc-950">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Floating Quick Actions */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label="Save to wishlist"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-background/90 text-foreground shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-background"
          >
            <Heart
              className={cn(
                "h-3.5 w-3.5 transition-all",
                wishlisted && "scale-110 fill-rose-500 text-rose-500"
              )}
            />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view product"
            className="flex h-8 w-8 translate-x-2 items-center justify-center rounded-full border border-border/60 bg-background/90 text-foreground opacity-0 shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-background group-hover:translate-x-0 group-hover:opacity-100"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Slide-up Quick Add Button */}
        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <Button
            onClick={() => addToCart(product, { color: selectedColor, openDrawer: true })}
            className="w-full rounded-xl bg-zinc-950/90 text-xs font-semibold text-white shadow-lg backdrop-blur-md hover:bg-zinc-900 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            size="sm"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick Add · {formatPrice(product.price)}
          </Button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold uppercase tracking-wider text-muted-foreground">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating}
            <span className="font-normal text-muted-foreground">
              ({product.reviewCount > 999 ? `${(product.reviewCount / 1000).toFixed(1)}k` : product.reviewCount})
            </span>
          </span>
        </div>

        <Link href={`/products/${product.id}`} className="mt-1.5">
          <h3 className="line-clamp-1 font-display text-[15px] font-semibold leading-snug transition-colors group-hover:text-brand">
            {product.shortName}
          </h3>
        </Link>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{product.name}</p>

        {/* Color Swatches */}
        {product.colors.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color) => (
              <button
                key={color.name}
                type="button"
                title={color.name}
                onClick={() => setSelectedColor(color.name)}
                className={cn(
                  "h-4 w-4 rounded-full border border-black/15 transition-transform dark:border-white/25",
                  selectedColor === color.name
                    ? "scale-110 ring-2 ring-brand ring-offset-2 ring-offset-card"
                    : "hover:scale-110"
                )}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        )}

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold tracking-tight">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          {product.stock <= 12 && (
            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
              Only {product.stock} left
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
