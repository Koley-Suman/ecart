"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp,
  CheckCircle2,
  LayoutGrid,
  List,
  Loader2,
  RotateCw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { BRANDS, CATEGORIES, PRODUCTS } from "@/data/catalog";
import { queryProducts, type SortOption } from "@/lib/product-query";
import { ProductCard } from "@/components/product/product-card";
import { ProductCardSkeleton } from "@/components/product/product-card-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

const PAGE_SIZE = 10;

export function ShopClient({ initialCategory }: { initialCategory?: string }) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialBadge = searchParams.get("badge") || "";

  const scopedProducts = useMemo(() => {
    if (!initialCategory) return PRODUCTS;
    return PRODUCTS.filter(
      (p) => p.category.toLowerCase() === initialCategory.toLowerCase()
    );
  }, [initialCategory]);

  const availableBrands = useMemo(() => {
    if (!initialCategory) return BRANDS;
    return Array.from(new Set(scopedProducts.map((p) => p.brand))).sort();
  }, [initialCategory, scopedProducts]);

  const maxCatalogPrice = useMemo(() => {
    const rawMax = scopedProducts.length
      ? Math.max(...scopedProducts.map((p) => p.price))
      : 16000;
    return Math.ceil(rawMax / 50) * 50 || 100;
  }, [scopedProducts]);

  // Filter states
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxCatalogPrice]);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyFlashDeal, setOnlyFlashDeal] = useState(initialBadge === "Flash Deal");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Initial synchronous snapshot so SSR/first paint renders immediately with zero flicker
  const initialSnapshot = useMemo(
    () =>
      queryProducts({
        q: initialQuery,
        categories: initialCategory ? [initialCategory] : [],
        onlyFlashDeal: initialBadge === "Flash Deal",
        page: 1,
        limit: PAGE_SIZE,
      }),
    [initialBadge, initialCategory, initialQuery]
  );

  // Infinite scroll pagination states
  const [items, setItems] = useState<Product[]>(initialSnapshot.items);
  const [total, setTotal] = useState<number>(initialSnapshot.total);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(initialSnapshot.hasMore);
  const [loadingInitial, setLoadingInitial] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const isFirstMount = useRef(true);

  // Sync URL query params cleanly on hydration and subsequent navigation
  const urlQuery = searchParams.get("q") || "";
  const urlFlash = searchParams.get("badge") === "Flash Deal";
  useEffect(() => {
    setQuery(urlQuery);
    setDebouncedQuery(urlQuery);
    setOnlyFlashDeal(urlFlash);
  }, [urlQuery, urlFlash]);

  // Debounce keyword input to avoid spamming /api/products while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const fetchCatalogPage = useCallback(
    async (targetPage: number, mode: "replace" | "append") => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (mode === "replace") {
        setLoadingInitial(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams();
        if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
        if (selectedCategories.length > 0) {
          params.set("categories", selectedCategories.join(","));
        }
        if (selectedBrands.length > 0) {
          params.set("brands", selectedBrands.join(","));
        }
        if (priceRange[0] > 0) params.set("minPrice", String(priceRange[0]));
        if (priceRange[1] < maxCatalogPrice) params.set("maxPrice", String(priceRange[1]));
        if (minRating > 0) params.set("minRating", String(minRating));
        if (onlyFlashDeal) params.set("flashDeal", "true");
        params.set("sort", sortBy);
        params.set("page", String(targetPage));
        params.set("limit", String(PAGE_SIZE));

        const waitForLoader =
          mode === "append"
            ? new Promise<void>((resolve, reject) => {
                const timer = setTimeout(resolve, 550);
                controller.signal.addEventListener(
                  "abort",
                  () => {
                    clearTimeout(timer);
                    reject(new DOMException("Aborted", "AbortError"));
                  },
                  { once: true }
                );
              })
            : Promise.resolve();

        const [res] = await Promise.all([
          fetch(`/api/products?${params.toString()}`, {
            signal: controller.signal,
          }),
          waitForLoader,
        ]);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = (await res.json()) as {
          items: Product[];
          total: number;
          page: number;
          hasMore: boolean;
        };

        setTotal(data.total);
        setPage(data.page);
        setHasMore(data.hasMore);
        setItems((prev) => {
          if (mode === "replace") return data.items;
          const seen = new Set(prev.map((p) => p.id));
          const uniqueNext = data.items.filter((p) => !seen.has(p.id));
          return [...prev, ...uniqueNext];
        });
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError("Failed to load products. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoadingInitial(false);
          setLoadingMore(false);
        }
      }
    },
    [
      debouncedQuery,
      maxCatalogPrice,
      minRating,
      onlyFlashDeal,
      priceRange,
      selectedBrands,
      selectedCategories,
      sortBy,
    ]
  );

  // Refetch page 1 whenever filters or sort change (skip redundant initial mount call)
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    fetchCatalogPage(1, "replace");
  }, [fetchCatalogPage]);

  // Infinite scroll IntersectionObserver watching bottom sentinel
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && hasMore && !loadingInitial && !loadingMore && !error) {
          fetchCatalogPage(page + 1, "append");
        }
      },
      { rootMargin: "0px 0px 40px 0px", threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [error, fetchCatalogPage, hasMore, loadingInitial, loadingMore, page]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const toggleItem = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const resetFilters = () => {
    setQuery("");
    setDebouncedQuery("");
    setSelectedCategories(initialCategory ? [initialCategory] : []);
    setSelectedBrands([]);
    setPriceRange([0, maxCatalogPrice]);
    setMinRating(0);
    setOnlyFlashDeal(false);
    setSortBy("featured");
  };

  const activeFilterCount =
    selectedBrands.length +
    (!initialCategory ? selectedCategories.length : 0) +
    (priceRange[0] > 0 || priceRange[1] < maxCatalogPrice ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (onlyFlashDeal ? 1 : 0);

  const sliderStep =
    maxCatalogPrice > 2000 ? 100 : maxCatalogPrice <= 200 ? 5 : 10;

  const FilterPanel = (
    <div className="space-y-6">
      {!initialCategory && (
        <div>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Department
          </h3>
          <div className="space-y-2.5">
            {CATEGORIES.map((cat) => (
              <label
                key={cat.slug}
                className="flex cursor-pointer items-center justify-between text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <Checkbox
                    checked={selectedCategories.includes(cat.slug)}
                    onCheckedChange={() => toggleItem(cat.slug, setSelectedCategories)}
                  />
                  <span>{cat.name}</span>
                </span>
                <span className="text-xs text-muted-foreground">{cat.itemCount}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Price Range
          </h3>
          <span className="text-xs font-semibold">
            {formatPrice(priceRange[0])} – {formatPrice(priceRange[1])}
          </span>
        </div>
        <Slider
          min={0}
          max={maxCatalogPrice}
          step={sliderStep}
          value={priceRange}
          onValueChange={(val) => setPriceRange([val[0], val[1]])}
        />
      </div>

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Brands ({availableBrands.length})
        </h3>
        <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
          {availableBrands.map((brand) => (
            <label key={brand} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox
                checked={selectedBrands.includes(brand)}
                onCheckedChange={() => toggleItem(brand, setSelectedBrands)}
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Customer Rating
        </h3>
        <div className="space-y-2">
          {[4.5, 4.0, 0].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(r)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                minRating === r
                  ? "border-brand bg-brand/10 text-brand"
                  : "border-transparent bg-muted/50 hover:bg-muted"
              )}
            >
              {r > 0 ? (
                <>
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{r}+ stars & up</span>
                </>
              ) : (
                <span>All ratings</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border bg-muted/40 p-3 text-sm font-medium">
        <Checkbox checked={onlyFlashDeal} onCheckedChange={(v) => setOnlyFlashDeal(Boolean(v))} />
        <span>Flash Deals & Big Savings</span>
      </label>

      {activeFilterCount > 0 && (
        <Button variant="outline" size="sm" className="w-full" onClick={resetFilters}>
          Reset All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="container pb-16 pt-6">
      {/* Compact Toolbar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border bg-card p-3.5 shadow-sm md:flex-row md:items-center md:justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDebouncedQuery(query);
          }}
          className="relative flex-1 md:max-w-sm"
        >
          <button
            type="submit"
            aria-label="Run search"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-brand"
          >
            <Search className="h-4 w-4" />
          </button>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              initialCategory
                ? `Search in ${initialCategory}...`
                : "Filter by keyword, brand, SKU..."
            }
            className="h-9 pl-10 pr-8 text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDebouncedQuery("");
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-medium text-muted-foreground">
            Loaded <strong className="text-foreground">{items.length}</strong> of{" "}
            <strong className="text-foreground">{total}</strong>{" "}
            {total === 1 ? "item" : "items"}
          </span>

          {/* Mobile filter drawer */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="brand" className="ml-1 px-1.5">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto p-6">
              <SheetHeader className="mb-6 border-0 p-0">
                <SheetTitle>Filter Catalog</SheetTitle>
              </SheetHeader>
              {FilterPanel}
            </SheetContent>
          </Sheet>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger className="h-9 w-[170px] text-xs">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="rating">Top Rated</SelectItem>
              <SelectItem value="discount">Biggest Savings</SelectItem>
            </SelectContent>
          </Select>

          <div className="hidden items-center rounded-lg border bg-muted/50 p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-md p-1.5 transition-colors",
                viewMode === "grid" ? "bg-background shadow-sm" : "text-muted-foreground"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={cn(
                "rounded-md p-1.5 transition-colors",
                viewMode === "list" ? "bg-background shadow-sm" : "text-muted-foreground"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Dismissible Active Filter Pills */}
      {(activeFilterCount > 0 || debouncedQuery.trim().length > 0) && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {debouncedQuery.trim() && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDebouncedQuery("");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand"
            >
              Search: &ldquo;{debouncedQuery.trim()}&rdquo; <X className="h-3 w-3" />
            </button>
          )}
          {!initialCategory &&
            selectedCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleItem(cat, setSelectedCategories)}
                className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium hover:border-brand"
              >
                {cat} <X className="h-3 w-3" />
              </button>
            ))}
          {selectedBrands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => toggleItem(brand, setSelectedBrands)}
              className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium hover:border-brand"
            >
              {brand} <X className="h-3 w-3" />
            </button>
          ))}
          {(priceRange[0] > 0 || priceRange[1] < maxCatalogPrice) && (
            <button
              type="button"
              onClick={() => setPriceRange([0, maxCatalogPrice])}
              className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium hover:border-brand"
            >
              {formatPrice(priceRange[0])} – {formatPrice(priceRange[1])}
              <X className="h-3 w-3" />
            </button>
          )}
          {minRating > 0 && (
            <button
              type="button"
              onClick={() => setMinRating(0)}
              className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium hover:border-brand"
            >
              {minRating}+ Stars <X className="h-3 w-3" />
            </button>
          )}
          {onlyFlashDeal && (
            <button
              type="button"
              onClick={() => setOnlyFlashDeal(false)}
              className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs font-medium hover:border-brand"
            >
              Flash Deals <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-brand hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border bg-card p-5 shadow-sm">
            {FilterPanel}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {loadingInitial ? (
            viewMode === "grid" ? (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} variant="grid" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} variant="list" />
                ))}
              </div>
            )
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/20 py-20 text-center">
              <Search className="h-10 w-10 text-muted-foreground/60" />
              <h3 className="mt-4 font-display text-xl font-semibold">No matching items</h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                Try clearing a few filters or widening your price range to explore our full catalog.
              </p>
              <Button variant="brand" className="mt-5" onClick={resetFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              {viewMode === "grid" ? (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} variant="grid" />
                  ))}
                  {loadingMore &&
                    Array.from({ length: 4 }).map((_, idx) => (
                      <ProductCardSkeleton key={`sk-${idx}`} variant="grid" />
                    ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} variant="list" />
                  ))}
                  {loadingMore &&
                    Array.from({ length: 2 }).map((_, idx) => (
                      <ProductCardSkeleton key={`sk-list-${idx}`} variant="list" />
                    ))}
                </div>
              )}

              {/* Error Recovery Banner */}
              {error && (
                <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-center">
                  <p className="text-sm font-medium text-destructive">{error}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchCatalogPage(items.length ? page + 1 : 1, items.length ? "append" : "replace")}
                  >
                    <RotateCw className="h-3.5 w-3.5" /> Retry
                  </Button>
                </div>
              )}

              {/* Infinite Scroll Sentinel & Bottom Loader */}
              <div ref={sentinelRef} className="mt-10 flex min-h-[64px] flex-col items-center justify-center gap-3">
                {loadingMore ? (
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-brand/30 bg-card px-5 py-2.5 text-xs font-semibold text-foreground shadow-md">
                    <Loader2 className="h-4 w-4 animate-spin text-brand" />
                    <span>Loading next {Math.min(PAGE_SIZE, total - items.length)} products...</span>
                  </div>
                ) : hasMore ? (
                  <button
                    type="button"
                    onClick={() => fetchCatalogPage(page + 1, "append")}
                    className="inline-flex items-center gap-2 rounded-full border border-dashed px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-brand hover:text-foreground"
                  >
                    Scroll to load more ({total - items.length} remaining)
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-3.5 py-1.5 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      All {total} products loaded
                    </span>
                    {items.length > PAGE_SIZE && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 rounded-full text-xs"
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                      >
                        <ArrowUp className="h-3 w-3" /> Back to Top
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
