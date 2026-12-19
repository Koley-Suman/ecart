# Ecart — Enterprise Next.js E-Commerce Storefront

A full-featured, enterprise-grade e-commerce storefront migrated from Vite/React to **Next.js (App Router, TypeScript)** with **shadcn/ui** components, **Tailwind CSS**, **GSAP** animations & micro-interactions, dark/light theming, Firebase authentication, and Stripe Checkout API route handlers (with graceful local demo fallback).

## Key Features

- **Enterprise Storefront (`/`)** — Glassmorphic sticky mega-header, GSAP ScrollTrigger hero & bento categories, marquee brand bar, filterable showcase tabs, Deal of the Day countdown, animated KPI counters, verified testimonials, and newsletter signup.
- **Advanced Catalog (`/shop` & `/categories/[category]`)** — Multi-facet filtering (department, brand, price slider, customer rating, flash deals), live search, grid/list toggle, and sorting.
- **Product Detail Page (`/products/[id]`)** — Multi-image gallery, finish/size pickers, quantity stepper, ZIP delivery estimator, tabbed specifications/overview/shipping, interactive customer review submission, and related items.
- **Global Quick Experiences** — Slide-over Shopping Bag drawer, Quick View modal, `⌘K` / `Ctrl+K` Command Search palette, and Light/Dark theme switcher.
- **Cart & Promo Codes (`/cart`)** — Free express shipping progress bar, quantity controls, move-to-wishlist, and live promo codes (`ECART10`, `WELCOME20`, `FREESHIP`).
- **Checkout & Orders (`/checkout`, `/orders`, `/success`, `/cancel`)** — Multi-step checkout with Next.js Route Handler `/api/checkout` (uses real Stripe Checkout when `STRIPE_SECRET_KEY` is configured, or seamless demo checkout locally), order timeline tracking, invoice printing, reorder action, and Lottie confirmation animations.
- **Authentication (`/auth`)** — Split-screen Sign In / Register with Firebase Auth + Google OAuth + one-click Demo Member sign-in.
- **API Routes** — `/api/checkout`, `/api/products`, and `/api/newsletter`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Copy `.env.example` to `.env.local` (already pre-created with your existing public Firebase config):

- `NEXT_PUBLIC_APP_URL` — Base URL (default `http://localhost:3000`)
- `NEXT_PUBLIC_FIREBASE_*` — Firebase web app credentials (optional; falls back cleanly to local mode)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` — Stripe test/live keys (optional; falls back to instant demo checkout when blank)

## Available Scripts

- `npm run dev` — Start development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run typecheck` — Run TypeScript type checking
- `npm run lint` — Run ESLint
