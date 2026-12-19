"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  ShoppingBag,
  Search,
  Heart,
  Menu,
  Sun,
  Moon,
  User,
  Package,
  LogOut,
  ChevronDown,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useStore } from "@/context/store-context";
import { CATEGORIES } from "@/data/catalog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { HeaderSearch } from "@/components/search/header-search";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const {
    user,
    cartCount,
    wishlist,
    setIsCartOpen,
    setIsSearchOpen,
    signOut,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const prevCount = useRef(cartCount);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // GSAP micro-interaction: spring pop when cart count increments
  useEffect(() => {
    if (cartCount !== prevCount.current && badgeRef.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 1.55, rotate: -10 },
        { scale: 1, rotate: 0, duration: 0.45, ease: "elastic.out(1, 0.4)" }
      );
      prevCount.current = cartCount;
    }
  }, [cartCount]);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const userInitials = user?.displayName
    ? user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "EC";

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="relative z-50 border-b border-zinc-200/70 bg-zinc-100 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
        <div className="container flex h-9 items-center justify-between text-[11px] font-medium tracking-wide">
          <div className="hidden items-center gap-2 text-zinc-600 dark:text-zinc-300 md:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Enterprise Grade Authenticity Guarantee</span>
          </div>
          <div className="mx-auto flex items-center gap-2 md:mx-0">
            <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-400" />
            <span>
              Complimentary express shipping over <strong>$75</strong> · Use code{" "}
              <span className="rounded bg-zinc-900/10 px-1.5 py-0.5 font-mono text-[10px] dark:bg-white/15">
                ECART10
              </span>{" "}
              for 10% off
            </span>
          </div>
          <Link
            href="/shop?badge=Flash+Deal"
            className="hidden items-center gap-1 text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white md:flex"
          >
            Flash Deals <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Main Sticky Glass Header */}
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300",
          scrolled
            ? "border-b border-border/70 bg-background/85 shadow-sm backdrop-blur-xl"
            : "border-b border-transparent bg-background/95 backdrop-blur-md"
        )}
      >
        <div className="container flex h-16 items-center justify-between gap-4">
          {/* Left: Mobile menu + Logo */}
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-xs font-bold text-background">
                      E
                    </span>
                    ECART
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1 p-4">
                  <Link
                    href="/"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    Home
                  </Link>
                  <Link
                    href="/shop"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    All Products
                  </Link>
                  <div className="my-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Categories
                  </div>
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/categories/${cat.slug}`}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-muted"
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-muted-foreground">{cat.itemCount}</span>
                    </Link>
                  ))}
                  <div className="my-3 h-px bg-border" />
                  <Link
                    href="/orders"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    Order Tracking
                  </Link>
                  <Link
                    href="/wishlist"
                    className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                  >
                    Wishlist ({wishlist.length})
                  </Link>
                  <Link
                    href="/auth"
                    className="mt-2 rounded-lg bg-primary px-3 py-2.5 text-center text-sm font-medium text-primary-foreground"
                  >
                    {user ? user.displayName : "Sign In / Register"}
                  </Link>
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="group flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-zinc-950 to-zinc-700 text-sm font-black text-white shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 dark:from-white dark:to-zinc-300 dark:text-zinc-950">
                E
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight">
                ecart<span className="text-brand">.</span>
              </span>
            </Link>
          </div>

          {/* Center: Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            <Link
              href="/shop"
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                pathname === "/shop" ? "text-foreground" : "text-muted-foreground"
              )}
            >
              Shop All
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                className={cn(
                  "flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                  pathname?.startsWith("/categories") ? "text-foreground" : "text-muted-foreground"
                )}
              >
                Categories
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    megaOpen && "rotate-180"
                  )}
                />
              </button>

              {megaOpen && (
                <div className="absolute left-1/2 top-full w-[640px] -translate-x-1/2 pt-3">
                  <div className="rounded-2xl border bg-popover/95 p-4 shadow-2xl backdrop-blur-xl">
                    <div className="grid grid-cols-2 gap-2">
                      {CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/categories/${cat.slug}`}
                          className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-muted"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cat.imageUrl}
                              alt={cat.name}
                              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground">{cat.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{cat.tagline}</p>
                          </div>
                        </Link>
                      ))}
                      <Link
                        href="/shop"
                        className="group flex items-center justify-between rounded-xl bg-brand/10 p-3 text-brand transition-colors hover:bg-brand/15"
                      >
                        <div>
                          <p className="text-sm font-semibold">Explore Entire Catalog</p>
                          <p className="text-xs opacity-80">Filter by brand, rating & price</p>
                        </div>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/categories/Phone"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Tech
            </Link>
            <Link
              href="/categories/Mens"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Apparel
            </Link>
            <Link
              href="/orders"
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                pathname === "/orders" ? "text-foreground" : "text-muted-foreground"
              )}
            >
              Orders
            </Link>
          </nav>

          {/* Right: Search, Theme, Wishlist, Account, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <HeaderSearch />

            <Button
              variant="ghost"
              size="icon"
              className="sm:hidden"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
            >
              <Search className="h-4.5 w-4.5" />
            </Button>

            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="rounded-full"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-400 transition-transform hover:rotate-45" />
                ) : (
                  <Moon className="h-4 w-4 text-zinc-700 transition-transform hover:-rotate-12" />
                )}
              </Button>
            )}

            <Button variant="ghost" size="icon" asChild className="relative rounded-full">
              <Link href="/wishlist" aria-label="Wishlist">
                <Heart className="h-4.5 w-4.5" />
                {mounted && wishlist.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-background" />
                )}
              </Link>
            </Button>

            {mounted && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="rounded-full ring-offset-background transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="h-8 w-8 border border-border">
                      <AvatarImage src={user.photoURL} alt={user.displayName} />
                      <AvatarFallback className="bg-brand text-[11px] font-bold text-white">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        {user.displayName}
                      </span>
                      <span className="truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/orders">
                      <Package className="h-4 w-4" /> My Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/wishlist">
                      <Heart className="h-4 w-4" /> Saved Wishlist ({wishlist.length})
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="icon" asChild className="rounded-full">
                <Link href="/auth" aria-label="Sign in">
                  <User className="h-4.5 w-4.5" />
                </Link>
              </Button>
            )}

            <Button
              variant="default"
              size="sm"
              onClick={() => setIsCartOpen(true)}
              className="relative h-9 gap-2 rounded-full px-3.5"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bag</span>
              <span
                ref={badgeRef}
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white"
              >
                {mounted ? cartCount : 0}
              </span>
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}
