"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/store-context";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function WishlistPage() {
  const { wishlist, addToCart } = useStore();

  const handleMoveAll = () => {
    wishlist.forEach((product) => {
      addToCart(product, { openDrawer: false });
    });
  };

  if (wishlist.length === 0) {
    return (
      <div className="container flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-500/10 text-rose-500">
          <Heart className="h-9 w-9" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-extrabold">Your wishlist is empty</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Tap the heart icon on any product to save favorites for later or compare options.
        </p>
        <Button variant="brand" size="lg" asChild className="mt-7 rounded-full">
          <Link href="/shop">
            Explore Products <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10 lg:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="outline" className="mb-2">
            Saved Collection
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Wishlist ({wishlist.length})
          </h1>
        </div>
        <Button variant="brand" onClick={handleMoveAll}>
          <ShoppingBag className="h-4 w-4" /> Add All to Bag
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
