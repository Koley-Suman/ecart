"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles, Tag, X } from "lucide-react";
import { useStore } from "@/context/store-context";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { queryProducts } from "@/lib/product-query";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export function CommandSearch() {
  const router = useRouter();
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState("");

  const { items: results, total } = useMemo(() => {
    const q = query.trim();
    if (!q) {
      const trending = PRODUCTS.filter((p) => p.trending).slice(0, 6);
      return { items: trending, total: trending.length };
    }
    return queryProducts({ q, page: 1, limit: 6 });
  }, [query]);

  const matchingCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATEGORIES.slice(0, 5);
    return CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q)
    );
  }, [query]);

  const goTo = (href: string) => {
    setIsSearchOpen(false);
    setQuery("");
    router.push(href);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      goTo(`/shop?q=${encodeURIComponent(query.trim())}`);
    } else {
      goTo("/shop");
    }
  };

  return (
    <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden p-0 [&>button[aria-label='Close modal']]:hidden">
        <DialogTitle className="sr-only">Search Ecart catalog</DialogTitle>
        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-b px-4 py-3">
          <Search className="h-4.5 w-4.5 shrink-0 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, brands (Apple, Sony, Nike...), or SKUs..."
            className="h-9 flex-1 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <Button type="submit" variant="brand" size="sm" className="h-8 rounded-lg px-3 text-xs">
            Search
          </Button>
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="max-h-[65vh] overflow-y-auto p-3">
          {matchingCategories.length > 0 && (
            <div className="mb-3">
              <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Categories
              </p>
              <div className="flex flex-wrap gap-1.5 px-2">
                {matchingCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => goTo(`/categories/${cat.slug}`)}
                    className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium transition-colors hover:border-brand hover:text-brand"
                  >
                    <Tag className="h-3 w-3" />
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="flex items-center gap-1.5 px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {!query.trim() && <Sparkles className="h-3 w-3 text-amber-500" />}
              {query.trim() ? `Matches (${total})` : "Trending Right Now"}
            </p>
            {results.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No products matched &ldquo;{query}&rdquo;. Try another keyword.
              </div>
            ) : (
              <div className="space-y-1">
                {results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(`/products/${item.id}`)}
                    className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border bg-white p-1 dark:bg-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.shortName}
                        className="h-full w-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.shortName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.brand} · {item.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold">
                        {formatPrice(item.price)}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {query.trim() && total > 0 && (
            <div className="mt-3 border-t pt-2.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-between text-xs font-semibold text-brand"
                onClick={() => goTo(`/shop?q=${encodeURIComponent(query.trim())}`)}
              >
                <span>View all {total} matching results for &ldquo;{query.trim()}&rdquo;</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
