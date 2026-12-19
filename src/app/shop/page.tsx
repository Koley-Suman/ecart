import React, { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { ShopClient } from "@/components/shop/shop-client";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Shop All Collections",
};

export default function ShopPage() {
  return (
    <div>
      <section className="border-b bg-gradient-to-b from-muted/50 to-background py-7">
        <div className="container">
          <nav className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-foreground">All Products</span>
          </nav>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore All Products
            </h1>
            <Badge variant="outline">{PRODUCTS.length} Items</Badge>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Filter across flagship electronics, precision wearables, footwear, and curated apparel.
            Every item ships with verified authenticity protection.
          </p>
        </div>
      </section>

      {/* Department Quick-Switcher Strip */}
      <div className="border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex items-center gap-2 overflow-x-auto py-3 no-scrollbar">
          <Link
            href="/shop"
            className="shrink-0 rounded-full border border-foreground bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background shadow-sm"
          >
            All Products
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-all hover:border-brand/40 hover:text-foreground"
            >
              <span>{cat.name}</span>
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground">
                {cat.itemCount}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <Suspense
        fallback={
          <div className="container py-8 text-sm text-muted-foreground">
            Loading catalog...
          </div>
        }
      >
        <ShopClient />
      </Suspense>
    </div>
  );
}
