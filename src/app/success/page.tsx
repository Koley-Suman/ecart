"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, MapPin, Package } from "lucide-react";
import { LottiePlayer } from "@/components/common/lottie-player";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/context/store-context";

function SuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  const sessionId = params.get("session_id");
  const { clearCart, getOrderById } = useStore();
  const order = orderId ? getOrderById(orderId) : undefined;

  useEffect(() => {
    if (sessionId) {
      clearCart();
    }
  }, [sessionId, clearCart]);

  const trackingHref = orderId ? `/orders/${encodeURIComponent(orderId)}` : "/orders";

  return (
    <div className="container flex flex-col items-center justify-center py-20 text-center">
      <div className="h-52 w-52">
        <LottiePlayer src="/Animation.json" className="h-full w-full" />
      </div>
      <Badge variant="success" className="mb-3 px-3 py-1">
        Payment Confirmed · Ready for Dispatch
      </Badge>
      <h1 className="font-display text-4xl font-extrabold tracking-tight">
        Order Placed Successfully!
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        Thank you for shopping with Ecart. Your parcel manifest and live route map have been
        generated and attached to your account.
      </p>
      {(orderId || sessionId) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-xl border bg-muted/50 px-5 py-3 text-xs">
          <span>
            Order ID:{" "}
            <strong className="font-mono text-foreground">
              {orderId || sessionId?.slice(0, 18)}
            </strong>
          </span>
          {order?.shipment?.trackingNumber && (
            <>
              <span className="text-muted-foreground">·</span>
              <span>
                Tracking:{" "}
                <strong className="font-mono text-brand">
                  {order.shipment.trackingNumber}
                </strong>
              </span>
            </>
          )}
        </div>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="brand" size="lg" asChild className="rounded-full">
          <Link href={trackingHref}>
            <MapPin className="h-4 w-4" /> Track Live Delivery Map
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild className="rounded-full">
          <Link href="/orders">
            <Package className="h-4 w-4" /> All Orders
          </Link>
        </Button>
        <Button variant="ghost" size="lg" asChild className="rounded-full">
          <Link href="/shop">
            Continue Shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="container py-20 text-center text-sm">Loading receipt...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
