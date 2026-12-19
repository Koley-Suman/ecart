"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, MapPin, Package } from "lucide-react";
import { LottiePlayer } from "@/components/common/lottie-player";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/context/store-context";
import { STORAGE_KEYS } from "@/lib/storage";
import { formatPrice } from "@/lib/utils";
import type { CartItem, Order, ShippingAddress } from "@/types";

interface PendingStripeOrder {
  sessionId?: string;
  shippingAddress: ShippingAddress;
  shippingMethod: "standard" | "express" | "overnight";
  shippingFee: number;
  paymentMethod: Order["paymentMethod"];
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
}

interface VerifiedSessionInfo {
  verified: boolean;
  amountTotal: number;
  currency: string;
  paymentStatus: string;
  customerEmail: string | null;
  paymentMethodTypes: string[];
}

function SuccessContent() {
  const params = useSearchParams();
  const orderIdParam = params.get("orderId");
  const sessionId = params.get("session_id");
  const { clearCart, getOrderById, placeOrder } = useStore();

  const [recordedOrderId, setRecordedOrderId] = useState<string | null>(orderIdParam);
  const [verifying, setVerifying] = useState<boolean>(Boolean(sessionId));
  const [verifiedInfo, setVerifiedInfo] = useState<VerifiedSessionInfo | null>(null);
  const processedSessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (!sessionId || processedSessionRef.current === sessionId) return;
    processedSessionRef.current = sessionId;

    const finalizeStripeOrder = async () => {
      try {
        const res = await fetch(`/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`);
        const data = (await res.json()) as VerifiedSessionInfo;
        if (res.ok) {
          setVerifiedInfo(data);
        }

        const rawPending = window.sessionStorage.getItem(STORAGE_KEYS.pendingStripeOrder);
        if (rawPending) {
          const pending = JSON.parse(rawPending) as PendingStripeOrder;
          const usedLink = data.paymentMethodTypes?.includes("link");
          const created = await placeOrder({
            shippingAddress: pending.shippingAddress,
            shippingMethod: pending.shippingMethod,
            shippingFee: pending.shippingFee,
            paymentMethod: usedLink ? "Stripe Link" : pending.paymentMethod || "Stripe Checkout",
            itemsOverride: pending.items,
            subtotalOverride: pending.subtotal,
            discountOverride: pending.discount,
            promoCodeOverride: pending.promoCode,
          });
          window.sessionStorage.removeItem(STORAGE_KEYS.pendingStripeOrder);
          setRecordedOrderId(created.id);
        } else {
          clearCart();
        }
      } catch {
        clearCart();
      } finally {
        setVerifying(false);
      }
    };

    finalizeStripeOrder();
  }, [sessionId, clearCart, placeOrder]);

  const activeOrder = recordedOrderId ? getOrderById(recordedOrderId) : undefined;
  const trackingHref = recordedOrderId
    ? `/orders/${encodeURIComponent(recordedOrderId)}`
    : "/orders";

  return (
    <div className="container flex flex-col items-center justify-center py-20 text-center">
      <div className="h-52 w-52">
        <LottiePlayer src="/Animation.json" className="h-full w-full" />
      </div>

      {verifying ? (
        <Badge variant="outline" className="mb-3 gap-1.5 px-3 py-1">
          <Loader2 className="h-3 w-3 animate-spin text-brand" /> Verifying Stripe Payment...
        </Badge>
      ) : (
        <Badge variant="success" className="mb-3 gap-1.5 px-3 py-1">
          <CheckCircle2 className="h-3 w-3" />
          {verifiedInfo?.verified
            ? `Stripe Payment Verified (${formatPrice(verifiedInfo.amountTotal)} ${verifiedInfo.currency})`
            : "Payment Confirmed · Ready for Dispatch"}
        </Badge>
      )}

      <h1 className="font-display text-4xl font-extrabold tracking-tight">
        Order Placed Successfully!
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        Thank you for shopping with Ecart. Your parcel manifest and live route map have been
        generated and attached to your account.
      </p>

      {(recordedOrderId || sessionId) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-xl border bg-muted/50 px-5 py-3 text-xs">
          {recordedOrderId && (
            <span>
              Order ID: <strong className="font-mono text-foreground">{recordedOrderId}</strong>
            </span>
          )}
          {activeOrder?.shipment?.trackingNumber && (
            <>
              <span className="text-muted-foreground">·</span>
              <span>
                Tracking:{" "}
                <strong className="font-mono text-brand">
                  {activeOrder.shipment.trackingNumber}
                </strong>
              </span>
            </>
          )}
          {sessionId && (
            <>
              {recordedOrderId && <span className="text-muted-foreground">·</span>}
              <span>
                Stripe Session:{" "}
                <strong className="font-mono text-foreground">{sessionId.slice(0, 18)}…</strong>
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
    <Suspense
      fallback={<div className="container py-20 text-center text-sm">Loading receipt...</div>}
    >
      <SuccessContent />
    </Suspense>
  );
}
