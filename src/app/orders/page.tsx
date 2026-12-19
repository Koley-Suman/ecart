"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Package, Printer } from "lucide-react";
import { useStore } from "@/context/store-context";
import { getProductById } from "@/data/catalog";
import { LottiePlayer } from "@/components/common/lottie-player";
import { DeliveryMap } from "@/components/orders/delivery-map";
import { OrderTrackerCard } from "@/components/orders/order-tracker-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Order } from "@/types";

type OrderFilter = "all" | "active" | "delivered";

export default function OrdersPage() {
  const { orders, addToCart, advanceOrderStatus } = useStore();
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (filter === "active") return orders.filter((o) => o.status !== "Delivered");
    if (filter === "delivered") return orders.filter((o) => o.status === "Delivered");
    return orders;
  }, [filter, orders]);

  const activeMapOrder = useMemo(() => {
    if (selectedOrderId) {
      const found = orders.find((o) => o.id === selectedOrderId);
      if (found) return found;
    }
    return orders.find((o) => o.status !== "Delivered") ?? orders[0];
  }, [orders, selectedOrderId]);

  const handleReorder = (items: Order["items"]) => {
    items.forEach((item) => {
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

  if (orders.length === 0) {
    return (
      <div className="container flex flex-col items-center justify-center py-20 text-center">
        <div className="h-60 w-60">
          <LottiePlayer src="/Animation_no_order.json" loop className="h-full w-full" />
        </div>
        <h1 className="font-display text-3xl font-extrabold">No orders yet</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Once you place an order, real-time shipment milestones and live delivery map tracking will
          appear here.
        </p>
        <Button variant="brand" size="lg" asChild className="mt-6 rounded-full">
          <Link href="/shop">
            Explore Collection <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  const activeCount = orders.filter((o) => o.status !== "Delivered").length;
  const deliveredCount = orders.length - activeCount;

  return (
    <div className="container py-10 lg:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="outline" className="mb-2">
            <Package className="h-3 w-3 text-brand" /> Order & Shipment Hub
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Orders & Live Delivery Map
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track live carrier routes, simulate delivery milestones, or inspect past receipts.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" /> Print History
        </Button>
      </div>

      {/* Featured Interactive Delivery Map */}
      {activeMapOrder && (
        <section className="mb-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <MapPin className="h-4 w-4 text-brand" />
              <span>
                Active Route View:{" "}
                <span className="font-mono text-brand">{activeMapOrder.id}</span>
              </span>
            </div>
            <Link
              href={`/orders/${activeMapOrder.id}`}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Open Full Shipment Ledger →
            </Link>
          </div>
          <DeliveryMap order={activeMapOrder} onAdvanceStatus={advanceOrderStatus} />
        </section>
      )}

      {/* Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 rounded-full border bg-muted/60 p-1">
          {[
            { id: "all" as const, label: `All (${orders.length})` },
            { id: "active" as const, label: `In Transit (${activeCount})` },
            { id: "delivered" as const, label: `Delivered (${deliveredCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                filter === tab.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {filteredOrders.map((order) => (
          <OrderTrackerCard
            key={order.id}
            order={order}
            isSelected={activeMapOrder?.id === order.id}
            onSelectForMap={(id) => {
              setSelectedOrderId(id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onReorder={handleReorder}
          />
        ))}
      </div>
    </div>
  );
}
