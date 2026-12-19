import { NextRequest, NextResponse } from "next/server";
import { CATEGORIES } from "@/data/catalog";
import { queryProducts, type SortOption } from "@/lib/product-query";

function parseList(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const categories = [
    ...parseList(searchParams.get("category")),
    ...parseList(searchParams.get("categories")),
  ];
  const brands = [
    ...parseList(searchParams.get("brand")),
    ...parseList(searchParams.get("brands")),
  ];

  const q = searchParams.get("q") || "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPriceRaw = searchParams.get("maxPrice");
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : Number.MAX_SAFE_INTEGER;
  const minRating = Number(searchParams.get("minRating") || 0);
  const onlyFlashDeal = searchParams.get("flashDeal") === "true";
  const sortBy = (searchParams.get("sort") || "featured") as SortOption;
  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 10);

  const result = queryProducts({
    q,
    categories,
    brands,
    minPrice: Number.isFinite(minPrice) ? minPrice : 0,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : Number.MAX_SAFE_INTEGER,
    minRating: Number.isFinite(minRating) ? minRating : 0,
    onlyFlashDeal,
    sortBy,
    page: Number.isFinite(page) ? page : 1,
    limit: Number.isFinite(limit) ? limit : 10,
  });

  return NextResponse.json({
    ...result,
    categories: CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, count: c.itemCount })),
  });
}
