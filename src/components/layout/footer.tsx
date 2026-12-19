"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe, Mail, MapPin, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES } from "@/data/catalog";

export function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Failed");
      setSubscribed(true);
      setEmail("");
      toast.success("Welcome to the Ecart Dispatch", {
        description: "Check your inbox for code ECART10 — 10% off your first order.",
      });
    } catch {
      toast.error("Could not subscribe right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-border bg-zinc-100/80 text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
      <div className="container py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-foreground">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-sm font-black text-background">
                E
              </span>
              <span className="font-display text-2xl font-extrabold tracking-tight">
                ecart<span className="text-brand">.</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Enterprise-curated flagship technology and contemporary apparel, shipped globally
              with bank-grade security and 2-year Ecart Care protection.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Private drops & member exclusives
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Subscribed! Use code <strong className="font-mono">ECART10</strong> at checkout.
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="bg-background"
                  />
                  <Button
                    type="submit"
                    disabled={submitting}
                    variant="brand"
                    className="shrink-0 gap-1.5"
                  >
                    {submitting ? "..." : "Join"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </form>
          </div>

          {/* Categories & Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8 lg:pl-12">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/shop"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    All Products
                  </Link>
                </li>
                {CATEGORIES.slice(0, 6).map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Customer Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/orders"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cart"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link
                    href="/wishlist"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Saved Wishlist
                  </Link>
                </li>
                <li>
                  <Link
                    href="/checkout"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Express Checkout
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Member Account
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Enterprise HQ
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>742 Market Street, Suite 4B, San Francisco, CA</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-brand" />
                  <span>concierge@ecart.dev</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 shrink-0 text-brand" />
                  <span>Ships to 40+ countries</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Payment Strip */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-7 text-xs text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} Ecart Commerce Inc. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 font-medium text-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              256-Bit SSL
            </span>
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[10px] font-semibold text-foreground">
              STRIPE
            </span>
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[10px] font-semibold text-foreground">
              VISA
            </span>
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[10px] font-semibold text-foreground">
              MASTERCARD
            </span>
            <span className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[10px] font-semibold text-foreground">
              APPLE PAY
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
