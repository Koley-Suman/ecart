import type { CategoryMeta } from "@/types";

export const CATEGORY_DEFINITIONS: Omit<CategoryMeta, "itemCount">[] = [
  {
    id: 1,
    slug: "Earphones",
    name: "Earphones",
    tagline: "Studio-tuned wireless freedom",
    description:
      "True wireless earbuds and wired monitors engineered with deep bass, adaptive noise isolation, and all-day battery life.",
    imageUrl: "/photos/earphone.png",
    accentGradient: "from-zinc-900 via-zinc-800 to-zinc-700",
    badgeColor:
      "bg-zinc-900/10 text-zinc-900 border-zinc-900/15 dark:bg-white/15 dark:text-white dark:border-white/20",
    surfaceClass:
      "bg-gradient-to-br from-zinc-200 via-zinc-100 to-stone-200 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-950 border-zinc-300/80 dark:border-zinc-700/80",
    watermarkText: "AUDIO",
    watermarkClass: "text-zinc-950/[0.08] dark:text-white/[0.08]",
    titleClass: "text-zinc-950 dark:text-white",
    taglineClass: "text-zinc-600 dark:text-zinc-300",
    ctaClass:
      "bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200",
    glowClass: "bg-zinc-500/20 dark:bg-indigo-400/20",
    layout: "tall",
  },
  {
    id: 2,
    slug: "Phone",
    name: "Phones",
    tagline: "Flagship speed & pro optics",
    description:
      "Next-generation smartphones with pro-grade camera systems, vibrant OLED displays, and all-day intelligent power.",
    imageUrl: "/photos/phone.png",
    accentGradient: "from-amber-200 via-orange-100 to-yellow-50",
    badgeColor:
      "bg-amber-950/10 text-amber-950 border-amber-900/15 dark:bg-amber-400/15 dark:text-amber-200 dark:border-amber-300/25",
    surfaceClass:
      "bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100 dark:from-amber-950/75 dark:via-stone-900 dark:to-orange-950/70 border-amber-300/60 dark:border-amber-700/40",
    watermarkText: "PHONES",
    watermarkClass: "text-amber-950/[0.09] dark:text-white/[0.08]",
    titleClass: "text-zinc-950 dark:text-amber-50",
    taglineClass: "text-amber-900/80 dark:text-amber-200/80",
    ctaClass:
      "bg-amber-950 text-amber-50 hover:bg-amber-900 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300",
    glowClass: "bg-amber-400/30 dark:bg-amber-500/20",
    layout: "wide",
  },
  {
    id: 3,
    slug: "Watch",
    name: "Smart Watches",
    tagline: "Precision health & telemetry",
    description:
      "Sapphire-glass smartwatches tracking ECG, recovery, workouts, and notifications with effortless elegance.",
    imageUrl: "/photos/smart_watch.png",
    accentGradient: "from-indigo-600 via-violet-600 to-purple-600",
    badgeColor:
      "bg-indigo-950/10 text-indigo-950 border-indigo-900/15 dark:bg-indigo-400/20 dark:text-indigo-100 dark:border-indigo-300/25",
    surfaceClass:
      "bg-gradient-to-br from-indigo-100 via-violet-100 to-purple-100 dark:from-indigo-950/90 dark:via-violet-950/85 dark:to-slate-950 border-indigo-300/60 dark:border-indigo-600/40",
    watermarkText: "WATCH",
    watermarkClass: "text-indigo-950/[0.09] dark:text-white/[0.08]",
    titleClass: "text-indigo-950 dark:text-white",
    taglineClass: "text-indigo-900/75 dark:text-indigo-200/85",
    ctaClass:
      "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-400 dark:text-zinc-950 dark:hover:bg-indigo-300",
    glowClass: "bg-indigo-400/30 dark:bg-violet-500/25",
    layout: "standard",
  },
  {
    id: 4,
    slug: "Sneakers",
    name: "Sneakers",
    tagline: "Engineered movement & form",
    description:
      "High-rebound performance trainers, court classics, and everyday silhouettes crafted for lasting comfort.",
    imageUrl: "/photos/shoes.png",
    accentGradient: "from-fuchsia-700 via-purple-700 to-indigo-800",
    badgeColor:
      "bg-fuchsia-950/10 text-fuchsia-950 border-fuchsia-900/15 dark:bg-fuchsia-400/20 dark:text-fuchsia-100 dark:border-fuchsia-300/25",
    surfaceClass:
      "bg-gradient-to-br from-fuchsia-100 via-purple-100 to-pink-100 dark:from-fuchsia-950/80 dark:via-purple-950/85 dark:to-zinc-950 border-fuchsia-300/60 dark:border-fuchsia-600/40",
    watermarkText: "SNEAKERS",
    watermarkClass: "text-fuchsia-950/[0.09] dark:text-white/[0.08]",
    titleClass: "text-fuchsia-950 dark:text-white",
    taglineClass: "text-fuchsia-900/75 dark:text-fuchsia-200/80",
    ctaClass:
      "bg-fuchsia-700 text-white hover:bg-fuchsia-800 dark:bg-fuchsia-400 dark:text-zinc-950 dark:hover:bg-fuchsia-300",
    glowClass: "bg-fuchsia-400/25 dark:bg-fuchsia-500/25",
    layout: "wide",
  },
  {
    id: 5,
    slug: "Headset",
    name: "Headsets",
    tagline: "Immersive spatial acoustics",
    description:
      "Over-ear active noise cancelling headphones with plush memory-foam cups and lossless hi-res wireless audio.",
    imageUrl: "/photos/headset.png",
    accentGradient: "from-rose-500 via-red-500 to-orange-500",
    badgeColor:
      "bg-rose-950/10 text-rose-950 border-rose-900/15 dark:bg-rose-400/20 dark:text-rose-100 dark:border-rose-300/25",
    surfaceClass:
      "bg-gradient-to-br from-rose-100 via-red-50 to-orange-100 dark:from-rose-950/85 dark:via-red-950/75 dark:to-zinc-950 border-rose-300/60 dark:border-rose-600/40",
    watermarkText: "SOUND",
    watermarkClass: "text-rose-950/[0.09] dark:text-white/[0.08]",
    titleClass: "text-rose-950 dark:text-white",
    taglineClass: "text-rose-900/75 dark:text-rose-200/85",
    ctaClass:
      "bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-400 dark:text-zinc-950 dark:hover:bg-rose-300",
    glowClass: "bg-rose-400/25 dark:bg-rose-500/25",
    layout: "standard",
  },
  {
    id: 6,
    slug: "Womens",
    name: "Women's",
    tagline: "Effortless contemporary style",
    description:
      "Curated seasonal apparel blending breathable natural fabrics, sharp tailoring, and relaxed modern silhouettes.",
    imageUrl: "/photos/women.png",
    accentGradient: "from-teal-200 via-emerald-100 to-cyan-100",
    badgeColor:
      "bg-teal-950/10 text-teal-950 border-teal-900/15 dark:bg-teal-400/20 dark:text-teal-100 dark:border-teal-300/25",
    surfaceClass:
      "bg-gradient-to-br from-teal-100 via-emerald-50 to-cyan-100 dark:from-teal-950/85 dark:via-emerald-950/75 dark:to-slate-950 border-teal-300/60 dark:border-teal-600/40",
    watermarkText: "WOMENS",
    watermarkClass: "text-teal-950/[0.09] dark:text-white/[0.08]",
    titleClass: "text-teal-950 dark:text-white",
    taglineClass: "text-teal-900/75 dark:text-teal-200/85",
    ctaClass:
      "bg-teal-800 text-white hover:bg-teal-900 dark:bg-teal-300 dark:text-zinc-950 dark:hover:bg-teal-200",
    glowClass: "bg-teal-400/25 dark:bg-teal-500/25",
    layout: "wide",
  },
  {
    id: 7,
    slug: "Mens",
    name: "Men's",
    tagline: "Timeless everyday essentials",
    description:
      "Structured outerwear, heavyweight tees, and refined layers built to transition seamlessly from studio to street.",
    imageUrl: "/photos/intro.png",
    accentGradient: "from-stone-200 via-amber-100 to-orange-50",
    badgeColor:
      "bg-stone-900/10 text-stone-900 border-stone-900/15 dark:bg-amber-300/15 dark:text-amber-100 dark:border-amber-200/25",
    surfaceClass:
      "bg-gradient-to-br from-stone-200 via-amber-50 to-orange-100/90 dark:from-stone-900 dark:via-neutral-900 dark:to-amber-950/65 border-stone-300/80 dark:border-stone-700/60",
    watermarkText: "MENS",
    watermarkClass: "text-stone-950/[0.09] dark:text-white/[0.08]",
    titleClass: "text-stone-950 dark:text-white",
    taglineClass: "text-stone-700 dark:text-stone-300",
    ctaClass:
      "bg-stone-900 text-white hover:bg-stone-800 dark:bg-amber-200 dark:text-zinc-950 dark:hover:bg-amber-100",
    glowClass: "bg-amber-400/20 dark:bg-amber-400/15",
    layout: "wide",
  },
  {
    id: 8,
    slug: "Lifestyle",
    name: "Lifestyle & Tech",
    tagline: "Workstations, home & sport",
    description:
      "Pro-grade laptops, architectural home accents, and active sports gear crafted for modern living.",
    imageUrl:
      "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp",
    accentGradient: "from-sky-200 via-blue-100 to-indigo-100",
    badgeColor:
      "bg-sky-950/10 text-sky-950 border-sky-900/15 dark:bg-sky-400/15 dark:text-sky-100 dark:border-sky-300/25",
    surfaceClass:
      "bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 dark:from-sky-950/80 dark:via-slate-900 dark:to-indigo-950/80 border-sky-300/60 dark:border-sky-700/50",
    watermarkText: "LIVING",
    watermarkClass: "text-sky-950/[0.09] dark:text-white/[0.08]",
    titleClass: "text-sky-950 dark:text-white",
    taglineClass: "text-sky-900/75 dark:text-sky-200/85",
    ctaClass:
      "bg-sky-900 text-white hover:bg-sky-800 dark:bg-sky-300 dark:text-zinc-950 dark:hover:bg-sky-200",
    glowClass: "bg-sky-400/25 dark:bg-sky-500/20",
    layout: "wide",
  },
];
