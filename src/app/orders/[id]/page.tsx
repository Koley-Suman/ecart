"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Printer,
  RotateCw,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { getProductById } from "@/data/catalog";
import { ORDER_TIMELINE } from "@/lib/shipment";
import { DeliveryMap } from "@/components/orders/delivery-map";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn, formatDate, formatPrice } from "@/lib/utils";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { getOrderById, advanceOrderStatus, addToCart } = useStore();
  const order = getOrderById(decodeURIComponent(params.id || ""));

  if (!order) {
    return (
      <div className="container py-20 text-center">
        <Package className="mx-auto h-12 w-12 text-muted-foreground/60" />
        <h1 className="mt-4 font-display text-3xl font-extrabold">Order not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn&apos;t locate that tracking reference in your current session.
        </p>
        <Button variant="brand" className="mt-6 rounded-full" asChild>
          <Link href="/orders">
            <ArrowLeft className="h-4 w-4" /> Back to Orders
          </Link>
        </Button>
      </div>
    );
  }

  const activeIndex = Math.max(0, ORDER_TIMELINE.indexOf(order.status));
  const checkpoints = order.shipment?.checkpoints ?? [];

  const handleReorder = () => {
    order.items.forEach((item) => {
      const full = getProductById(item.id);
      if (full) {
        addToCart(full, {
          quantity: item.quantity,
          color: item.selectedColor,
          size: item.selectedSize,
          openDrawer: true,
        });
      }
    });
  };

  return (
    <div className="container py-10 lg:py-14">
      {/* Top Back + Actions */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">
              Order <span className="font-mono text-brand">{order.id}</span>
            </h1>
            <Badge variant={order.status === "Delivered" ? "success" : "brand"}>
              {order.status}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Placed on {formatDate(order.createdAt)} · {order.paymentMethod}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Print Receipt
          </Button>
          <Button variant="brand" size="sm" onClick={handleReorder}>
            <RotateCw className="h-3.5 w-3.5" /> Reorder All
          </Button>
        </div>
      </div>

      {/* Full Live Map */}
      <div className="mb-8">
        <DeliveryMap order={order} onAdvanceStatus={advanceOrderStatus} />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Detailed Checkpoint Audit Log */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="mb-6 font-display text-lg font-bold">Shipment Milestone Log</h2>
            <ol className="relative space-y-6 border-l border-border pl-6">
              {checkpoints.map((cp, idx) => {
                const reached = idx <= activeIndex;
                const isCurrent = idx === activeIndex;
                return (
                  <li key={cp.id} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2",
                        reached
                          ? order.status === "Delivered"
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-brand bg-brand text-white"
                          : "border-border bg-background"
                      )}
                    >
                      {reached && <CheckCircle2 className="h-2.5 w-2.5" />}
                    </span>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={cn(
                          "text-sm font-bold",
                          isCurrent
                            ? "text-brand"
                            : reached
                            ? "text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {cp.title}
                      </p>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" /> {cp.timestamp}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                      {cp.location} ({cp.hubCode})
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {cp.description}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Right: Shipping & Financial Receipt */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold">
              <MapPin className="h-4 w-4 text-brand" /> Delivery Address
            </h2>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p className="font-semibold text-foreground">{order.shippingAddress.fullName}</p>
              <p>
                {order.shippingAddress.address}
                {order.shippingAddress.apartment ? `, ${order.shippingAddress.apartment}` : ""}
              </p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              {order.shippingAddress.phone && <p className="pt-1">{order.shippingAddress.phone}</p>}
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="mb-4 font-display text-base font-bold">Items & Receipt</h2>
            <ul className="divide-y">
              {order.items.map((item) => (
                <li
                  key={`${item.id}-${item.selectedColor || ""}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm first:pt-0"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.id}`}
                      className="block truncate font-semibold hover:text-brand"
                    >
                      {item.shortName}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      Qty {item.quantity}
                      {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                      {item.selectedSize ? ` · ${item.selectedSize}` : ""}
                    </p>
                  </div>
                  <span className="font-display font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <Separator className="my-4" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="text-foreground">{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Promo ({order.promoCode})</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-foreground">
                  {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax</span>
                <span className="text-foreground">{formatPrice(order.tax)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-display text-lg font-extrabold">
                <span>Total Paid</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              Protected by 2-Year Ecart Care & 30-Day Returns
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
