"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import {
  CATEGORIES,
  PRODUCTS,
  STORE_STATS,
  TESTIMONIALS,
  TRUST_FEATURES,
} from "@/data/catalog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/product/product-card";
import {
  AnimatedCounter,
  Magnetic,
  ScrollReveal,
  StaggerReveal,
} from "@/components/motion/gsap-primitives";
import { useStore } from "@/context/store-context";
import { cn, formatPrice } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const TRUST_ICONS = {
  Truck,
  ShieldCheck,
  RotateCcw,
  Lock,
};

const PARTNER_BRANDS = [
  "APPLE",
  "SONY",
  "SAMSUNG",
  "NIKE",
  "ADIDAS",
  "XIAOMI",
  "BOAT",
  "OPPO",
  "ATELIER",
  "HERITAGE CO.",
];

const SHOWCASE_TABS = [
  { id: "trending", label: "Trending" },
  { id: "featured", label: "Featured" },
  { id: "new", label: "New Arrivals" },
  { id: "deals", label: "Flash Deals" },
] as const;

// True 12-column bento layout math:
// Row 1: Earphones (3x2) + Phones (5x1) + Watch (4x1) = 12
// Row 2: [Earphones cont.] + Sneakers (6x1) + Headset (3x1) = 12
// Row 3: Womens (4x1) + Mens (4x1) + Lifestyle (4x1) = 12
const BENTO_SLOTS: Record<string, { span: string; imgClass: string; watermarkClass: string }> = {
  Earphones: {
    span: "md:col-span-2 lg:col-span-3 lg:row-span-2 min-h-[300px] lg:min-h-[476px]",
    imgClass:
      "right-0 bottom-0 h-[58%] w-[92%] lg:h-[60%] lg:w-[95%] object-contain object-bottom",
    watermarkClass:
      "left-4 right-4 top-1/2 -translate-y-1/2 text-center text-[3.6rem] sm:text-[4.2rem] lg:text-[4.5rem] leading-none",
  },
  Phone: {
    span: "md:col-span-1 lg:col-span-5 min-h-[230px] lg:min-h-[230px]",
    imgClass: "right-3 bottom-0 h-[92%] w-[46%] object-contain object-bottom",
    watermarkClass: "left-5 bottom-2 text-[3.2rem] sm:text-[3.8rem] lg:text-[4.25rem] leading-none",
  },
  Watch: {
    span: "md:col-span-1 lg:col-span-4 min-h-[230px] lg:min-h-[230px]",
    imgClass: "right-2 bottom-1 h-[86%] w-[48%] object-contain object-bottom",
    watermarkClass: "left-5 bottom-2 text-[3rem] sm:text-[3.4rem] lg:text-[3.75rem] leading-none",
  },
  Sneakers: {
    span: "md:col-span-2 lg:col-span-6 min-h-[230px] lg:min-h-[230px]",
    imgClass: "right-4 bottom-1 h-[88%] w-[52%] object-contain object-bottom",
    watermarkClass: "left-5 bottom-2 text-[3.2rem] sm:text-[4rem] lg:text-[4.75rem] leading-none",
  },
  Headset: {
    span: "md:col-span-1 lg:col-span-3 min-h-[230px] lg:min-h-[230px]",
    imgClass: "right-1 bottom-0 h-[82%] w-[56%] object-contain object-bottom",
    watermarkClass: "left-4 bottom-2 text-[2.75rem] sm:text-[3rem] lg:text-[3.3rem] leading-none",
  },
  Womens: {
    span: "md:col-span-1 lg:col-span-4 min-h-[250px] lg:min-h-[256px]",
    imgClass: "right-3 bottom-0 h-[94%] w-[46%] object-contain object-bottom",
    watermarkClass: "left-5 bottom-2 text-[3rem] sm:text-[3.5rem] lg:text-[3.75rem] leading-none",
  },
  Mens: {
    span: "md:col-span-1 lg:col-span-4 min-h-[250px] lg:min-h-[256px]",
    imgClass: "right-3 bottom-0 h-[94%] w-[46%] object-contain object-bottom",
    watermarkClass: "left-5 bottom-2 text-[3.2rem] sm:text-[3.8rem] lg:text-[4.25rem] leading-none",
  },
  Lifestyle: {
    span: "md:col-span-1 lg:col-span-4 min-h-[250px] lg:min-h-[256px]",
    imgClass: "right-3 bottom-2 h-[82%] w-[48%] object-contain object-bottom mix-blend-multiply dark:mix-blend-normal",
    watermarkClass: "left-5 bottom-2 text-[3rem] sm:text-[3.5rem] lg:text-[3.85rem] leading-none",
  },
};

export function HomeClient() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useStore();
  const [activeTab, setActiveTab] = useState<(typeof SHOWCASE_TABS)[number]["id"]>("trending");
  const [timeLeft, setTimeLeft] = useState({ hours: 11, minutes: 42, seconds: 19 });

  const dealProduct = PRODUCTS.find((p) => p.id === 13) ?? PRODUCTS[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-eyebrow", { y: 16, opacity: 0, duration: 0.5 })
        .from(".hero-title-line", { y: 36, opacity: 0, duration: 0.7, stagger: 0.08 }, "-=0.25")
        .from(".hero-desc", { y: 16, opacity: 0, duration: 0.55 }, "-=0.35")
        .from(".hero-cta", { y: 16, opacity: 0, duration: 0.45, stagger: 0.08 }, "-=0.3")
        .from(".hero-metrics > div", { y: 14, opacity: 0, duration: 0.45, stagger: 0.06 }, "-=0.25")
        .from(
          ".hero-visual",
          { scale: 0.95, opacity: 0, y: 20, duration: 0.85, ease: "power3.out" },
          "-=0.7"
        )
        .from(
          ".hero-float-card",
          { y: 18, opacity: 0, scale: 0.95, duration: 0.6, stagger: 0.12 },
          "-=0.4"
        );

      gsap.to(".hero-float-a", {
        y: -8,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".hero-float-b", {
        y: 8,
        duration: 4.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".hero-parallax-img", {
        y: -30,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const displayedProducts = (() => {
    if (activeTab === "featured") return PRODUCTS.filter((p) => p.featured).slice(0, 8);
    if (activeTab === "new")
      return PRODUCTS.filter((p) => p.badge === "New Arrival" || p.id >= 14).slice(0, 8);
    if (activeTab === "deals")
      return [...PRODUCTS]
        .sort(
          (a, b) =>
            (b.originalPrice - b.price) / b.originalPrice -
            (a.originalPrice - a.price) / a.originalPrice
        )
        .slice(0, 8);
    return PRODUCTS.filter((p) => p.trending || p.badge === "Best Seller").slice(0, 8);
  })();

  return (
    <div className="overflow-x-clip">
      {/* HERO SECTION */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-background via-muted/25 to-background"
      >
        <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
        <div className="bg-radial-glow pointer-events-none absolute inset-0" />

        <div className="container relative grid items-center gap-10 py-10 lg:grid-cols-12 lg:py-14">
          {/* Left Copy Column */}
          <div className="lg:col-span-6">
            <div className="hero-eyebrow inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Season 2026 Flagship Collection · Live Now
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl xl:text-[4rem]">
              <span className="hero-title-line block text-foreground">Elevated gear</span>
              <span className="hero-title-line block text-foreground">for the modern</span>
              <span className="hero-title-line block bg-gradient-to-r from-brand via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                everyday icon.
              </span>
            </h1>

            <p className="hero-desc mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              Curated flagship smartphones, studio-grade acoustics, precision smartwatches, and
              contemporary apparel—backed by express delivery and 2-year Ecart Care.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Magnetic className="hero-cta">
                <Button
                  variant="brand"
                  size="xl"
                  asChild
                  className="rounded-full shadow-lg shadow-brand/25"
                >
                  <Link href="/shop">
                    Explore Collection <ArrowRight className="h-4.5 w-4.5" />
                  </Link>
                </Button>
              </Magnetic>
              <div className="hero-cta">
                <Button variant="outline" size="xl" asChild className="rounded-full">
                  <Link href="/categories/Phone">Shop Flagship Tech</Link>
                </Button>
              </div>
            </div>

            {/* Inline Social Proof */}
            <div className="hero-metrics mt-8 flex flex-wrap items-center gap-8 border-t border-border/80 pt-6">
              <div>
                <p className="font-display text-2xl font-extrabold text-foreground">4.9/5</p>
                <p className="text-xs text-muted-foreground">From 128k+ buyers</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-foreground">48h</p>
                <p className="text-xs text-muted-foreground">Avg. express delivery</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-foreground">100%</p>
                <p className="text-xs text-muted-foreground">Verified authentic</p>
              </div>
            </div>
          </div>

          {/* Right Editorial Visual Stage (Dual-Mode Aware) */}
          <div className="hero-visual relative flex items-center justify-center lg:col-span-6">
            <div className="relative aspect-[5/4.5] w-full max-w-[540px] overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-gradient-to-br from-rose-200 via-pink-100 to-indigo-200 p-5 shadow-2xl shadow-zinc-900/10 dark:border-white/15 dark:from-indigo-950 dark:via-fuchsia-950/90 dark:to-zinc-950 dark:shadow-brand/20">
              {/* Soft decorative orbs */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/50 blur-3xl dark:bg-violet-500/25" />
              <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-amber-300/40 blur-3xl dark:bg-rose-500/20" />

              {/* Bold Visible Backdrop Wordmark */}
              <div className="pointer-events-none absolute inset-x-0 top-5 select-none text-center font-display text-[5.25rem] font-black tracking-tighter text-zinc-950/[0.13] dark:text-white/[0.16] sm:text-[6.5rem]">
                ECART
              </div>

              {/* Hero Model Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/shopping_model.png"
                alt="Ecart Flagship Style"
                className="hero-parallax-img relative z-10 mx-auto h-full w-full object-contain object-bottom drop-shadow-[0_22px_36px_rgba(0,0,0,0.28)]"
              />

              {/* Floating Card A */}
              <Link
                href="/products/13"
                className="hero-float-card hero-float-a absolute left-4 top-6 z-20 flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white/95 p-2.5 pr-4 shadow-xl backdrop-blur-xl transition-transform hover:scale-105 dark:border-white/15 dark:bg-zinc-900/95 sm:left-5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/photos/headset.png"
                    alt="Sony Headset"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground">Sony ULT WEAR</p>
                  <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" /> 4.9 · $199
                  </p>
                </div>
              </Link>

              {/* Floating Card B */}
              <Link
                href="/shop?badge=Flash+Deal"
                className="hero-float-card hero-float-b absolute bottom-5 right-4 z-20 flex items-center gap-2.5 rounded-2xl border border-zinc-900/10 bg-zinc-950/90 px-4 py-3 text-white shadow-xl backdrop-blur-xl transition-transform hover:scale-105 dark:border-white/20 dark:bg-white/95 dark:text-zinc-950 sm:right-5"
              >
                <CheckCircle2 className="h-5 w-5 text-emerald-400 dark:text-emerald-600" />
                <div>
                  <p className="text-[11px] font-semibold">Express Dispatch Active</p>
                  <p className="text-[10px] text-zinc-300 dark:text-zinc-600">
                    Free shipping over $75
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND MARQUEE */}
      <div className="relative overflow-hidden border-b border-border/70 bg-muted/40 py-3.5">
        <div className="flex w-max animate-marquee items-center gap-14 whitespace-nowrap">
          {[...PARTNER_BRANDS, ...PARTNER_BRANDS].map((brand, idx) => (
            <span
              key={`${brand}-${idx}`}
              className="font-display text-xs font-bold tracking-[0.26em] text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>

      {/* TRUST PILLARS */}
      <section className="container py-10 lg:py-12">
        <StaggerReveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_FEATURES.map((feat) => {
            const Icon = TRUST_ICONS[feat.icon as keyof typeof TRUST_ICONS];
            return (
              <div
                key={feat.title}
                className="flex items-start gap-4 rounded-2xl border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-md"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-foreground">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {feat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </StaggerReveal>
      </section>

      {/* TRUE 12-COLUMN BENTO CATEGORY SHOWCASE */}
      <section className="container py-8 lg:py-14">
        <ScrollReveal className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="outline" className="mb-2.5">
              Curated Departments
            </Badge>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Shop by Category
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Explore our flagship tech, acoustics, footwear, and seasonal apparel collections.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="group rounded-full">
            <Link href="/shop">
              View All Categories
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </ScrollReveal>

        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-12">
          {CATEGORIES.map((cat) => {
            const slot = BENTO_SLOTS[cat.slug] ?? {
              span: "lg:col-span-4 min-h-[240px]",
              imgClass: "right-2 bottom-0 h-[80%] w-[52%] object-contain object-bottom",
              watermarkClass: "left-5 bottom-2 text-5xl leading-none",
            };

            return (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className={cn(
                  "group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl",
                  cat.surfaceClass,
                  slot.span
                )}
              >
                {/* Soft ambient glow orb */}
                <div
                  className={cn(
                    "pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125",
                    cat.glowClass
                  )}
                />

                {/* Top text content */}
                <div className="relative z-20 max-w-[68%]">
                  <span
                    className={cn(
                      "inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm",
                      cat.badgeColor
                    )}
                  >
                    {cat.itemCount} items
                  </span>
                  <h3
                    className={cn(
                      "mt-2.5 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-[1.75rem]",
                      cat.titleClass
                    )}
                  >
                    {cat.name}
                  </h3>
                  <p className={cn("mt-1 text-xs font-medium sm:text-sm", cat.taglineClass)}>
                    {cat.tagline}
                  </p>
                </div>

                {/* Bold VISIBLE Background Watermark Text */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute z-0 select-none font-display font-black uppercase tracking-tighter transition-transform duration-700 ease-out group-hover:scale-105",
                    cat.watermarkClass,
                    slot.watermarkClass
                  )}
                >
                  {cat.watermarkText}
                </span>

                {/* Product / Editorial Cutout Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className={cn(
                    "pointer-events-none absolute z-10 drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)] transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-2",
                    slot.imgClass
                  )}
                />

                {/* Bottom Action Pill */}
                <div className="relative z-20 mt-4">
                  <span
                    className={cn(
                      "inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm transition-all duration-300 group-hover:gap-2.5",
                      cat.ctaClass
                    )}
                  >
                    Explore
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FILTERABLE PRODUCT SHOWCASE */}
      <section className="container py-12 lg:py-16">
        <ScrollReveal className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Badge variant="brand" className="mb-2.5">
              Curated Picks
            </Badge>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Most Loved Right Now
            </h2>
          </div>

          <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full border bg-muted/60 p-1">
            {SHOWCASE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200",
                  activeTab === tab.id
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </ScrollReveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button variant="outline" size="lg" asChild className="rounded-full">
            <Link href="/shop">
              Browse All {PRODUCTS.length} Products <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* DEAL OF THE DAY SPOTLIGHT (Dual-Mode Polished) */}
      <section className="container py-8 lg:py-14">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-indigo-200/70 bg-gradient-to-br from-indigo-50 via-white to-violet-100/80 text-zinc-950 shadow-xl dark:border-white/10 dark:from-zinc-950 dark:via-indigo-950/60 dark:to-zinc-950 dark:text-white">
            <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-indigo-500/15 via-violet-500/10 to-transparent dark:from-indigo-600/30 dark:via-violet-600/15" />

            <div className="grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-12 lg:p-14">
              <div className="relative z-10 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                  <Zap className="h-3.5 w-3.5 fill-current" />
                  Deal of the Day · Limited Stock
                </div>

                <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
                  {dealProduct.shortName}
                  <span className="mt-1 block text-xl font-medium text-muted-foreground dark:text-zinc-400 sm:text-2xl">
                    Studio Noise Cancelling Wireless
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground dark:text-zinc-300 sm:text-base">
                  {dealProduct.description}
                </p>

                {/* Countdown Timer */}
                <div className="mt-7 flex items-center gap-3">
                  {[
                    { val: timeLeft.hours, label: "HRS" },
                    { val: timeLeft.minutes, label: "MIN" },
                    { val: timeLeft.seconds, label: "SEC" },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="flex min-w-[68px] flex-col items-center rounded-2xl border border-border bg-white/80 px-3 py-2.5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/5"
                    >
                      <span className="font-mono text-2xl font-bold text-foreground dark:text-white">
                        {String(unit.val).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] tracking-widest text-muted-foreground dark:text-zinc-400">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Button
                    variant="brand"
                    size="xl"
                    className="rounded-full shadow-lg shadow-brand/25"
                    onClick={() => addToCart(dealProduct, { openDrawer: true })}
                  >
                    Claim Deal · {formatPrice(dealProduct.price)}
                    <span className="ml-1 text-xs line-through opacity-75">
                      {formatPrice(dealProduct.originalPrice)}
                    </span>
                  </Button>
                  <Button variant="outline" size="xl" asChild className="rounded-full">
                    <Link href={`/products/${dealProduct.id}`}>Inspect Specs</Link>
                  </Button>
                </div>
              </div>

              <div className="relative flex items-center justify-center lg:col-span-5">
                <div className="relative flex aspect-square w-full max-w-[340px] items-center justify-center rounded-full border border-indigo-200/80 bg-white/60 p-8 shadow-inner backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/photos/headset.png"
                    alt={dealProduct.shortName}
                    className="h-full w-full animate-float object-contain drop-shadow-[0_24px_34px_rgba(79,70,229,0.35)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ENTERPRISE STATS */}
      <section className="border-y border-border/70 bg-muted/35 py-14 lg:py-16">
        <div className="container">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STORE_STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                  className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl"
                />
                <p className="mt-2 text-sm font-medium text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="container py-14 lg:py-20">
        <ScrollReveal className="mx-auto mb-10 max-w-2xl text-center">
          <Badge variant="outline" className="mb-3">
            Verified Customer Voices
          </Badge>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Trusted by over 128,000 members
          </h2>
          <p className="mt-3 text-muted-foreground">
            From designers and engineers to everyday commuters, hear why members switch to Ecart.
          </p>
        </ScrollReveal>

        <StaggerReveal className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl"
            >
              <div>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground/90">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  {t.product}
                </Badge>
              </div>
            </div>
          ))}
        </StaggerReveal>
      </section>
    </div>
  );
}
