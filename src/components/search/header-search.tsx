"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { queryProducts } from "@/lib/product-query";
import { CATEGORIES } from "@/data/catalog";
import { formatPrice } from "@/lib/utils";

export function HeaderSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { items, total } = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return { items: [], total: 0 };
    return queryProducts({ q: trimmed, page: 1, limit: 5 });
  }, [query]);

  const matchingCategories = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed) || c.slug.toLowerCase().includes(trimmed)
    ).slice(0, 3);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const navigateTo = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <form
        onSubmit={handleSubmit}
        className="flex h-9 w-56 items-center gap-2 rounded-full border border-input bg-muted/40 px-3 transition-all focus-within:w-72 focus-within:border-brand focus-within:bg-background focus-within:ring-2 focus-within:ring-brand/20 lg:w-64 lg:focus-within:w-80"
      >
        <button
          type="submit"
          aria-label="Submit search"
          className="text-muted-foreground transition-colors hover:text-brand"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
        </button>
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search gear, brands..."
          className="h-full w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        ) : (
          <kbd className="hidden rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground lg:inline-block">
            ⌘K
          </kbd>
        )}
      </form>

      {showDropdown && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[360px] overflow-hidden rounded-2xl border bg-popover p-2 shadow-2xl">
          {matchingCategories.length > 0 && (
            <div className="mb-2 border-b pb-2">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Departments
              </p>
              <div className="flex flex-wrap gap-1.5 px-2">
                {matchingCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => navigateTo(`/categories/${cat.slug}`)}
                    className="rounded-full border bg-muted/60 px-2.5 py-1 text-[11px] font-semibold hover:border-brand hover:text-brand"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-muted-foreground">
              No matches for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="space-y-1">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(`/products/${item.id}`)}
                  className="group flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-muted"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-white p-1 dark:bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.shortName}
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {item.shortName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {item.brand} · {item.category}
                    </p>
                  </div>
                  <span className="font-display text-xs font-bold text-foreground">
                    {formatPrice(item.price)}
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => navigateTo(`/shop?q=${encodeURIComponent(query.trim())}`)}
                className="mt-1 flex w-full items-center justify-between rounded-xl border-t px-3 py-2 text-xs font-semibold text-brand hover:bg-brand/10"
              >
                <span>View all {total} results</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
