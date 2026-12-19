"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/store-context";
import { cn, formatPrice, getDiscountPercent } from "@/lib/utils";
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
  const isExternalPhoto = product.imageUrl.startsWith("http");
  const topLabel = product.badge ?? (discountPct >= 15 ? `-${discountPct}%` : null);

  if (variant === "list") {
    return (
      <article className="group flex flex-col gap-5 rounded-2xl border border-border/80 bg-card p-4 transition-all duration-300 hover:border-foreground/20 hover:shadow-lg sm:flex-row sm:items-center">
        <Link
          href={`/products/${product.id}`}
          className={cn(
            "relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl p-4 sm:w-48",
            isExternalPhoto
              ? "bg-[#F4F4F5] dark:bg-zinc-200"
              : "bg-[#F4F4F5] dark:bg-zinc-900"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className={cn(
              "h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]",
              isExternalPhoto && "mix-blend-multiply"
            )}
          />
          {topLabel && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-900 shadow-sm dark:bg-zinc-950/90 dark:text-zinc-100">
              {topLabel}
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {product.brand} · {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {product.rating}
                <span className="font-normal text-muted-foreground">
                  ({product.reviewCount})
                </span>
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

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-3">
            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="font-display text-xl font-bold">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Save {discountPct}%
                </span>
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
                size="sm"
                onClick={() => addToCart(product, { color: selectedColor, openDrawer: true })}
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
              </Button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card transition-all duration-300 hover:border-foreground/20 hover:shadow-xl hover:shadow-zinc-900/[0.06] dark:hover:shadow-black/40">
      {/* Studio Gallery Image Stage */}
      <div
        className={cn(
          "relative aspect-[4/4.1] w-full overflow-hidden p-6",
          isExternalPhoto ? "bg-[#F4F4F5] dark:bg-zinc-200" : "bg-[#F4F4F5] dark:bg-zinc-900"
        )}
      >
        <Link
          href={`/products/${product.id}`}
          className="flex h-full w-full items-center justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.shortName}
            loading="lazy"
            className={cn(
              "h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]",
              isExternalPhoto && "mix-blend-multiply"
            )}
          />
        </Link>

        {/* Single Restrained Editorial Tag */}
        {topLabel && (
          <span className="pointer-events-none absolute left-3.5 top-3.5 z-10 rounded-md bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-zinc-900 shadow-sm dark:bg-zinc-950/90 dark:text-zinc-100">
            {topLabel}
          </span>
        )}

        {/* Calm Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label="Save to wishlist"
          className="absolute right-3.5 top-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-sm transition-all duration-200 hover:scale-105 hover:text-zinc-950 dark:bg-zinc-950/85 dark:text-zinc-200 dark:hover:text-white"
        >
          <Heart
            className={cn(
              "h-3.5 w-3.5 transition-all",
              wishlisted && "scale-110 fill-rose-500 text-rose-500"
            )}
          />
        </button>

        {/* Flush Architectural Frosted Action Bar on Hover */}
        <div className="absolute inset-x-0 bottom-0 z-20 translate-y-full border-t border-black/5 bg-white/85 px-3 py-2.5 backdrop-blur-md transition-transform duration-300 ease-out group-hover:translate-y-0 dark:border-white/10 dark:bg-zinc-950/85">
          <div className="flex items-center gap-2">
            <Button
              onClick={() => addToCart(product, { color: selectedColor, openDrawer: true })}
              className="h-9 flex-1 rounded-lg bg-zinc-950 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              size="sm"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add to Bag
            </Button>
            <button
              type="button"
              onClick={() => setQuickViewProduct(product)}
              aria-label="Quick view product"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white/90 text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Typographic Info Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 font-medium tabular-nums text-foreground/80">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating}
          </span>
        </div>

        <Link href={`/products/${product.id}`} className="mt-1.5 block">
          <h3 className="line-clamp-1 font-display text-[15px] font-semibold leading-snug text-foreground transition-colors group-hover:text-brand">
            {product.shortName}
          </h3>
        </Link>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{product.category}</p>

        {/* Price + Swatches Row */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/50 pt-3.5">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-display text-base font-bold tracking-tight text-foreground">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 3).map((color) => (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  onClick={() => setSelectedColor(color.name)}
                  className={cn(
                    "h-3.5 w-3.5 rounded-full border border-black/15 transition-transform dark:border-white/25",
                    selectedColor === color.name
                      ? "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-card"
                      : "hover:scale-110"
                  )}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
