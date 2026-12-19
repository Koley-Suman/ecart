"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ChevronRight, ShieldCheck, Star, Tag, Truck } from "lucide-react";
import type { CategoryMeta } from "@/types";
import { CATEGORIES } from "@/data/catalog";
import { cn, formatPrice } from "@/lib/utils";

interface CategoryHeaderProps {
  meta: CategoryMeta;
  stats: {
    count: number;
    minPrice: number;
    maxPrice: number;
    avgRating: number;
    brandCount: number;
  };
}

export function CategoryHeader({ meta, stats }: CategoryHeaderProps) {
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".cat-stagger", {
        y: 14,
        opacity: 0,
        duration: 0.5,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "transform",
      });
      gsap.from(".cat-showcase", {
        scale: 0.92,
        opacity: 0,
        y: 10,
        duration: 0.6,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, headerRef);

    return () => ctx.revert();
  }, [meta.slug]);

  return (
    <div ref={headerRef}>
      {/* Compact Dual-Mode Editorial Category Banner */}
      <section className={cn("relative overflow-hidden border-b", meta.surfaceClass)}>
        {/* Subtle glow orb */}
        <div
          className={cn(
            "pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl",
            meta.glowClass
          )}
        />

        {/* Visible subtle watermark word behind image */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-1 right-6 hidden select-none font-display text-7xl font-black uppercase tracking-tighter md:block lg:text-8xl",
            meta.watermarkClass
          )}
        >
          {meta.watermarkText}
        </span>

        <div className="container relative z-10 flex flex-col justify-between gap-6 py-6 md:flex-row md:items-center md:py-7">
          {/* Left Content */}
          <div className="min-w-0 max-w-2xl">
            <nav
              aria-label="Breadcrumb"
              className={cn(
                "cat-stagger mb-2 flex flex-wrap items-center gap-1.5 text-xs font-medium",
                meta.taglineClass
              )}
            >
              <Link href="/" className="transition-opacity hover:opacity-100">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <Link href="/shop" className="transition-opacity hover:opacity-100">
                Shop
              </Link>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className={cn("font-semibold", meta.titleClass)}>{meta.name}</span>
            </nav>

            <div className="cat-stagger flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1
                className={cn(
                  "font-display text-3xl font-extrabold tracking-tight sm:text-4xl",
                  meta.titleClass
                )}
              >
                {meta.name}
              </h1>
              <span
                className={cn(
                  "text-xs font-semibold uppercase tracking-widest",
                  meta.taglineClass
                )}
              >
                {meta.tagline}
              </span>
            </div>

            <p
              className={cn(
                "cat-stagger mt-1.5 line-clamp-2 max-w-xl text-sm leading-relaxed",
                meta.taglineClass
              )}
            >
              {meta.description}
            </p>

            {/* Live Compact Metrics Row */}
            <div className="cat-stagger mt-4 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm",
                  meta.badgeColor
                )}
              >
                <Tag className="h-3 w-3" />
                {stats.count} {stats.count === 1 ? "Product" : "Products"} · {stats.brandCount}{" "}
                Brands
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm",
                  meta.badgeColor
                )}
              >
                From {formatPrice(stats.minPrice)} to {formatPrice(stats.maxPrice)}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm",
                  meta.badgeColor
                )}
              >
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {stats.avgRating.toFixed(1)} Avg Rating
              </span>
              <span
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm sm:inline-flex",
                  meta.badgeColor
                )}
              >
                <Truck className="h-3 w-3" />
                Free Express over $75
              </span>
              <span
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm lg:inline-flex",
                  meta.badgeColor
                )}
              >
                <ShieldCheck className="h-3 w-3" />
                Verified Authentic
              </span>
            </div>
          </div>

          {/* Right Framed Showcase Pedestal */}
          <div className="cat-showcase hidden shrink-0 md:flex">
            <div className="group relative flex h-32 w-32 items-center justify-center rounded-2xl border border-black/10 bg-white/65 p-3 shadow-xl backdrop-blur-md transition-transform duration-300 hover:scale-105 dark:border-white/15 dark:bg-white/10 lg:h-36 lg:w-36">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={meta.imageUrl}
                alt={meta.name}
                className="h-full w-full object-contain drop-shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Instant Department Switcher Strip */}
      <div className="border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex items-center gap-2 overflow-x-auto py-3 no-scrollbar">
          <Link
            href="/shop"
            className="shrink-0 rounded-full border border-border bg-muted/50 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            All Products
          </Link>
          {CATEGORIES.map((cat) => {
            const active = cat.slug === meta.slug;
            return (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                  active
                    ? "border-foreground bg-foreground text-background shadow-sm"
                    : "border-border bg-background text-muted-foreground hover:border-brand/40 hover:text-foreground"
                )}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] leading-none",
                    active
                      ? "bg-background/20 text-background"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {cat.itemCount}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
