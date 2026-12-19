import type { CategoryMeta, CategorySlug, Product, PromoCode } from "@/types";
import { CATEGORY_DEFINITIONS } from "@/data/categories";
import { ELECTRONICS_PRODUCTS } from "@/data/products/electronics";
import { FASHION_PRODUCTS } from "@/data/products/fashion";
import { INTERNET_TECH_PRODUCTS } from "@/data/products/internet-tech";
import { INTERNET_LIFESTYLE_PRODUCTS } from "@/data/products/internet-lifestyle";

export const PRODUCTS: Product[] = [
  ...ELECTRONICS_PRODUCTS,
  ...FASHION_PRODUCTS,
  ...INTERNET_TECH_PRODUCTS,
  ...INTERNET_LIFESTYLE_PRODUCTS,
];

export const CATEGORIES: CategoryMeta[] = CATEGORY_DEFINITIONS.map((def) => ({
  ...def,
  itemCount: PRODUCTS.filter((p) => p.category === def.slug).length,
}));

export const PROMO_CODES: PromoCode[] = [
  {
    code: "ECART10",
    description: "10% off orders over $50",
    type: "percent",
    value: 10,
    minSubtotal: 50,
  },
  {
    code: "WELCOME20",
    description: "$20 off orders over $120",
    type: "fixed",
    value: 20,
    minSubtotal: 120,
  },
  {
    code: "FREESHIP",
    description: "Free express shipping on any order",
    type: "shipping",
    value: 15,
    minSubtotal: 0,
  },
];

export const STORE_STATS = [
  { label: "Verified Customers", value: 128000, suffix: "+" },
  { label: "Products Shipped", value: 410000, suffix: "+" },
  { label: "Average Rating", value: 4.9, suffix: "/5", decimals: 1 },
  { label: "On-Time Delivery", value: 99.2, suffix: "%", decimals: 1 },
];

export const TESTIMONIALS = [
  {
    id: "t-1",
    name: "Nadia Williams",
    role: "Creative Director, Studio North",
    quote:
      "Ecart feels like shopping at a flagship boutique online. Every order arrives beautifully packaged within 48 hours and the product curation is genuinely top-tier.",
    rating: 5,
    product: "Sony ULT WEAR",
    initials: "NW",
  },
  {
    id: "t-2",
    name: "Rohan Sharma",
    role: "Staff Software Engineer",
    quote:
      "Fast checkout, transparent specs, and zero clutter. I grabbed an iPhone 15 and Watch SE bundle and the whole experience was seamless from search to doorstep.",
    rating: 5,
    product: "iPhone 15 Black",
    initials: "RS",
  },
  {
    id: "t-3",
    name: "Claire Dubois",
    role: "Architectural Photographer",
    quote:
      "The quality across both tech and apparel is rare to find in one storefront. Their 30-day exchange flow made swapping sneaker sizes effortless.",
    rating: 5,
    product: "Kensington Trench Coat",
    initials: "CD",
  },
];

export const TRUST_FEATURES = [
  {
    icon: "Truck",
    title: "Free Express Shipping",
    description: "Complimentary delivery on every order over $75 worldwide.",
  },
  {
    icon: "ShieldCheck",
    title: "2-Year Ecart Care",
    description: "Extended authenticity & warranty protection on all flagship gear.",
  },
  {
    icon: "RotateCcw",
    title: "30-Day Hassle-Free Returns",
    description: "Instant prepaid return labels & rapid refund processing.",
  },
  {
    icon: "Lock",
    title: "Bank-Grade Checkout",
    description: "256-bit TLS encryption powered by Stripe Payment Infrastructure.",
  },
];

export const BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort();

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
}

export function getProductsByCategory(slug: string): Product[] {
  return PRODUCTS.filter((p) => p.category.toLowerCase() === slug.toLowerCase());
}

export function getProductById(id: number | string): Product | undefined {
  return PRODUCTS.find((p) => p.id === Number(id) || p.slug === String(id));
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  const others = PRODUCTS.filter(
    (p) => p.category !== product.category && p.id !== product.id
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getCategorySlugList(): CategorySlug[] {
  return CATEGORIES.map((c) => c.slug);
}
