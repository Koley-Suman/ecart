import { PRODUCTS } from "@/data/catalog";
import type { Product } from "@/types";

export type SortOption = "featured" | "price-asc" | "price-desc" | "rating" | "discount";

export interface ProductQueryParams {
  q?: string;
  categories?: string[];
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  onlyFlashDeal?: boolean;
  sortBy?: SortOption;
  page?: number;
  limit?: number;
}

export interface ProductQueryResult {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  nextPage: number | null;
}

export function queryProducts({
  q = "",
  categories = [],
  brands = [],
  minPrice = 0,
  maxPrice = Number.MAX_SAFE_INTEGER,
  minRating = 0,
  onlyFlashDeal = false,
  sortBy = "featured",
  page = 1,
  limit = 10,
}: ProductQueryParams): ProductQueryResult {
  const normalizedQuery = q.trim().toLowerCase();

  const filtered = PRODUCTS.filter((p) => {
    if (normalizedQuery) {
      const match =
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.shortName.toLowerCase().includes(normalizedQuery) ||
        p.brand.toLowerCase().includes(normalizedQuery) ||
        p.category.toLowerCase().includes(normalizedQuery) ||
        p.description.toLowerCase().includes(normalizedQuery) ||
        p.sku.toLowerCase().includes(normalizedQuery);
      if (!match) return false;
    }

    if (
      categories.length > 0 &&
      !categories.some((c) => c.toLowerCase() === p.category.toLowerCase())
    ) {
      return false;
    }

    if (
      brands.length > 0 &&
      !brands.some((b) => b.toLowerCase() === p.brand.toLowerCase())
    ) {
      return false;
    }

    if (p.price < minPrice || p.price > maxPrice) return false;
    if (p.rating < minRating) return false;

    if (onlyFlashDeal && p.badge !== "Flash Deal" && p.originalPrice - p.price < 30) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case "discount":
      sorted.sort(
        (a, b) =>
          (b.originalPrice - b.price) / b.originalPrice -
          (a.originalPrice - a.price) / a.originalPrice
      );
      break;
    default:
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  const safeLimit = Math.max(1, Math.min(60, limit));
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * safeLimit;
  const end = start + safeLimit;
  const items = sorted.slice(start, end);
  const hasMore = end < sorted.length;

  return {
    items,
    total: sorted.length,
    page: safePage,
    limit: safeLimit,
    hasMore,
    nextPage: hasMore ? safePage + 1 : null,
  };
}
