"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { LottiePlayer } from "@/components/common/lottie-player";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function CancelPage() {
  return (
    <div className="container flex flex-col items-center justify-center py-20 text-center">
      <div className="h-48 w-48">
        <LottiePlayer src="/Animation_cancel.json" className="h-full w-full" />
      </div>
      <Badge variant="destructive" className="mb-3 px-3 py-1">
        Payment Canceled
      </Badge>
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Checkout Was Canceled
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        No charges were made to your payment method. Your items are safely saved in your shopping
        bag whenever you&apos;re ready to continue.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="brand" size="lg" asChild className="rounded-full">
          <Link href="/cart">
            <ShoppingBag className="h-4 w-4" /> Return to Bag
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild className="rounded-full">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" /> Back to Storefront
          </Link>
        </Button>
      </div>
    </div>
  );
}
