"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Package,
  RotateCw,
  Truck,
} from "lucide-react";
import type { Order } from "@/types";
import { ORDER_TIMELINE } from "@/lib/shipment";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn, formatDate, formatPrice } from "@/lib/utils";

interface OrderTrackerCardProps {
  order: Order;
  isSelected?: boolean;
  onSelectForMap?: (orderId: string) => void;
  onReorder: (items: Order["items"]) => void;
}

export function OrderTrackerCard({
  order,
  isSelected = false,
  onSelectForMap,
  onReorder,
}: OrderTrackerCardProps) {
  const activeIndex = Math.max(0, ORDER_TIMELINE.indexOf(order.status));
  const isDelivered = order.status === "Delivered";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-sm transition-all",
        isSelected && "border-brand ring-2 ring-brand/20"
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-muted/40 px-6 py-4">
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs">
          <div>
            <p className="text-muted-foreground">Order ID</p>
            <p className="font-mono font-bold text-foreground">{order.id}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Placed On</p>
            <p className="font-semibold text-foreground">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total Paid</p>
            <p className="font-display text-sm font-bold text-foreground">
              {formatPrice(order.total)}
            </p>
          </div>
          {order.shipment && (
            <div>
              <p className="text-muted-foreground">Tracking #</p>
              <p className="font-mono font-semibold text-foreground">
                {order.shipment.trackingNumber}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={isDelivered ? "success" : "brand"} className="px-3 py-1">
            {isDelivered ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : order.status === "Out for Delivery" || order.status === "Shipped" ? (
              <Truck className="h-3 w-3" />
            ) : (
              <Package className="h-3 w-3" />
            )}
            {order.status}
          </Badge>
        </div>
      </div>

      {/* 5-Stage Milestone Bar */}
      <div className="border-b px-6 py-4">
        <div className="grid grid-cols-5 gap-2">
          {ORDER_TIMELINE.map((step, idx) => {
            const done = idx <= activeIndex;
            return (
              <div key={step} className="space-y-1.5">
                <div
                  className={cn(
                    "h-1.5 rounded-full transition-colors",
                    done
                      ? isDelivered
                        ? "bg-emerald-500"
                        : "bg-brand"
                      : "bg-muted"
                  )}
                />
                <p
                  className={cn(
                    "truncate text-[10px] font-semibold sm:text-[11px]",
                    done ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {step}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Items */}
      <div className="p-6">
        <ul className="divide-y">
          {order.items.map((item) => (
            <li
              key={`${order.id}-${item.id}-${item.selectedColor || ""}`}
              className="flex flex-col gap-4 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <Link
                href={`/products/${item.id}`}
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border bg-white p-2 dark:bg-zinc-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.shortName}
                  className={cn(
                    "h-full w-full object-contain",
                    item.imageUrl.startsWith("http") && "mix-blend-multiply"
                  )}
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.id}`}
                  className="font-display text-sm font-bold hover:text-brand"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">
                  Qty {item.quantity} ·{" "}
                  {[item.selectedColor, item.selectedSize].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span className="font-display text-base font-bold">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <Separator className="my-5" />

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>
            Destination:{" "}
            <strong className="text-foreground">{order.shippingAddress.fullName}</strong> —{" "}
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.postalCode}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {onSelectForMap && (
              <Button
                type="button"
                variant={isSelected ? "brand" : "outline"}
                size="sm"
                onClick={() => onSelectForMap(order.id)}
              >
                <MapPin className="h-3.5 w-3.5" />
                {isSelected ? "Viewing on Map" : "Focus Map"}
              </Button>
            )}
            <Button variant="outline" size="sm" asChild>
              <Link href={`/orders/${order.id}`}>
                Full Tracking <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onReorder(order.items)}>
              <RotateCw className="h-3.5 w-3.5" /> Reorder
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
