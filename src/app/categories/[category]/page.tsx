import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategoryBySlug, getProductsByCategory } from "@/data/catalog";
import { CategoryHeader } from "@/components/category/category-header";
import { ShopClient } from "@/components/shop/shop-client";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = getCategoryBySlug(category);
  if (!meta) return { title: "Category Not Found" };
  return {
    title: meta.name,
    description: meta.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = getCategoryBySlug(category);

  if (!meta) {
    notFound();
  }

  const items = getProductsByCategory(meta.slug);
  const minPrice = items.length ? Math.min(...items.map((p) => p.price)) : 0;
  const maxPrice = items.length ? Math.max(...items.map((p) => p.price)) : 0;
  const avgRating = items.length
    ? items.reduce((acc, p) => acc + p.rating, 0) / items.length
    : 0;
  const brandCount = new Set(items.map((p) => p.brand)).size;

  return (
    <div>
      <CategoryHeader
        meta={meta}
        stats={{
          count: items.length,
          minPrice,
          maxPrice,
          avgRating,
          brandCount,
        }}
      />

      <Suspense
        fallback={
          <div className="container py-8 text-sm text-muted-foreground">
            Loading collection...
          </div>
        }
      >
        <ShopClient initialCategory={meta.slug} />
      </Suspense>
    </div>
  );
}
