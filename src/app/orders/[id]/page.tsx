"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  FastForward,
  FileText,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  Package,
  Phone,
  Printer,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/store-context";
import { getProductById } from "@/data/catalog";
import { ORDER_TIMELINE, getNextOrderStatus } from "@/lib/shipment";
import { DeliveryMap } from "@/components/orders/delivery-map";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatDate, formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const STAGE_ICONS: Record<OrderStatus, React.ComponentType<{ className?: string }>> = {
  Confirmed: CheckCircle2,
  Processing: Package,
  Shipped: Truck,
  "Out for Delivery": MapPin,
  Delivered: ShieldCheck,
};

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { getOrderById, advanceOrderStatus, addToCart } = useStore();
  const order = getOrderById(decodeURIComponent(params.id || ""));

  const [supportOpen, setSupportOpen] = useState(false);
  const [supportTopic, setSupportTopic] = useState("delivery");
  const [supportNote, setSupportNote] = useState("");

  if (!order) {
    return (
      <div className="container py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <Package className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-extrabold">Order not found</h1>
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
  const progressPct = Math.round(((activeIndex + 1) / ORDER_TIMELINE.length) * 100);
  const checkpoints = order.shipment?.checkpoints ?? [];
  const nextStatus = getNextOrderStatus(order.status);
  const isDelivered = order.status === "Delivered";
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const copyValue = (label: string, val: string) => {
    navigator.clipboard.writeText(val);
    toast.success(`${label} copied`, { description: val });
  };

  const handleReorderAll = () => {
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

  const handleReorderSingle = (item: (typeof order.items)[number]) => {
    const full = getProductById(item.id);
    if (full) {
      addToCart(full, {
        quantity: 1,
        color: item.selectedColor,
        size: item.selectedSize,
        openDrawer: true,
      });
    }
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Concierge ticket opened", {
      description: `Reference ${order.id} · Our team will reply to ${order.shippingAddress.email} within 2 hours.`,
    });
    setSupportNote("");
    setSupportOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/35 via-background to-background pb-16">
      {/* Executive Header Surface */}
      <section className="border-b bg-card/80 backdrop-blur-md">
        <div className="container py-7 lg:py-9">
          {/* Breadcrumb */}
          <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/orders" className="hover:text-foreground">
              Orders
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-mono font-semibold text-foreground">{order.id}</span>
          </nav>

          {/* Title & Action Bar */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Order <span className="font-mono text-brand">{order.id}</span>
                </h1>
                <button
                  type="button"
                  onClick={() => copyValue("Order ID", order.id)}
                  aria-label="Copy Order ID"
                  className="rounded-lg border bg-muted/50 p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <Badge
                  variant={isDelivered ? "success" : "brand"}
                  className="px-3 py-1 text-xs"
                >
                  {isDelivered ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Truck className="h-3.5 w-3.5" />
                  )}
                  {order.status}
                </Badge>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Placed on <strong className="text-foreground">{formatDate(order.createdAt)}</strong>
                </span>
                {order.shipment && (
                  <span className="inline-flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5" />
                    Tracking:
                    <button
                      type="button"
                      onClick={() =>
                        copyValue("Tracking Number", order.shipment!.trackingNumber)
                      }
                      className="inline-flex items-center gap-1 font-mono font-semibold text-foreground hover:text-brand"
                    >
                      {order.shipment.trackingNumber}
                      <Copy className="h-3 w-3" />
                    </button>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" />
                  {order.paymentMethod}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {nextStatus && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => advanceOrderStatus(order.id)}
                  className="rounded-full border-brand/30 text-brand hover:bg-brand/10 hover:text-brand"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  Simulate: {nextStatus}
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="rounded-full"
              >
                <Printer className="h-3.5 w-3.5" /> Print Invoice
              </Button>
              <Button
                variant="brand"
                size="sm"
                onClick={handleReorderAll}
                className="rounded-full"
              >
                <RotateCw className="h-3.5 w-3.5" /> Buy Again
              </Button>
            </div>
          </div>

          {/* 5-Stage Visual Milestone Stepper */}
          <div className="mt-7 rounded-2xl border bg-background p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">
                Fulfillment Progress ({activeIndex + 1} of {ORDER_TIMELINE.length})
              </span>
              <span className="font-mono font-bold text-brand">{progressPct}%</span>
            </div>
            <Progress value={progressPct} className="h-2" />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {ORDER_TIMELINE.map((stage, idx) => {
                const Icon = STAGE_ICONS[stage];
                const completed = idx <= activeIndex;
                const current = idx === activeIndex;
                const cp = checkpoints.find((c) => c.stage === stage);
                return (
                  <div
                    key={stage}
                    className={cn(
                      "flex items-start gap-2.5 rounded-xl border p-2.5 transition-colors",
                      current
                        ? "border-brand/40 bg-brand/5"
                        : completed
                        ? "border-border bg-muted/30"
                        : "border-transparent bg-transparent opacity-55"
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                        completed
                          ? isDelivered
                            ? "bg-emerald-500 text-white"
                            : "bg-brand text-white"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">{stage}</p>
                      <p className="truncate font-mono text-[10px] text-muted-foreground">
                        {cp?.timestamp || "Pending"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="container mt-8 space-y-8">
        {/* 4 Executive Telemetry Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {isDelivered ? "Delivered On" : "Estimated Arrival"}
            </p>
            <p className="mt-1.5 font-display text-lg font-bold text-foreground">
              {order.estimatedDelivery}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {order.shipment?.serviceLevel || `${order.shippingMethod} shipping`}
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Carrier &amp; Courier
            </p>
            <p className="mt-1.5 font-display text-lg font-bold text-foreground">
              {order.shipment?.carrier || "Ecart Air Express"}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {order.shipment
                ? `${order.shipment.courierName} · ${order.shipment.courierVehicle}`
                : "Priority courier assigned"}
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Parcel Manifest
            </p>
            <p className="mt-1.5 font-display text-lg font-bold text-foreground">
              {totalUnits} {totalUnits === 1 ? "Item" : "Items"} ·{" "}
              {order.shipment?.weightKg ?? 1.2} kg
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              Origin: {order.shipment?.originHub || "San Francisco HQ"}
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Payment Summary
            </p>
            <p className="mt-1.5 font-display text-lg font-bold text-foreground tabular-nums">
              {formatPrice(order.total)}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <Lock className="h-3 w-3" /> Authorized · {order.paymentMethod}
            </p>
          </div>
        </div>

        {/* Interactive Live Route Delivery Map */}
        <DeliveryMap order={order} onAdvanceStatus={advanceOrderStatus} />

        {/* Two-Column Enterprise Workspace */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Ordered Items + Checkpoint Audit Log */}
          <div className="space-y-8 lg:col-span-7">
            {/* Ordered Items with Studio Thumbnails */}
            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
              <div className="flex items-center justify-between border-b bg-muted/35 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="h-4.5 w-4.5 text-brand" />
                  <h2 className="font-display text-base font-bold">
                    Ordered Items ({totalUnits})
                  </h2>
                </div>
                <span className="text-xs text-muted-foreground">
                  {order.items.length} unique SKU{order.items.length > 1 ? "s" : ""}
                </span>
              </div>

              <ul className="divide-y">
                {order.items.map((item) => {
                  const isExternal = item.imageUrl.startsWith("http");
                  return (
                    <li
                      key={`${order.id}-${item.id}-${item.selectedColor || ""}-${item.selectedSize || ""}`}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <Link
                        href={`/products/${item.id}`}
                        className={cn(
                          "flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-2.5 transition-transform hover:scale-105",
                          isExternal
                            ? "bg-[#F4F4F5] dark:bg-zinc-200"
                            : "bg-[#F4F4F5] dark:bg-zinc-900"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={item.shortName}
                          className={cn(
                            "h-full w-full object-contain",
                            isExternal && "mix-blend-multiply"
                          )}
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          <span>{item.brand}</span>
                          <span>·</span>
                          <span>{item.category}</span>
                        </div>

                        <Link
                          href={`/products/${item.id}`}
                          className="mt-1 inline-flex items-center gap-1 font-display text-base font-bold text-foreground transition-colors hover:text-brand"
                        >
                          <span className="line-clamp-1">{item.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        </Link>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-foreground">
                            Qty: {item.quantity}
                          </span>
                          {item.selectedColor && (
                            <span className="rounded-md bg-muted px-2 py-0.5">
                              {item.selectedColor}
                            </span>
                          )}
                          {item.selectedSize && (
                            <span className="rounded-md bg-muted px-2 py-0.5">
                              {item.selectedSize}
                            </span>
                          )}
                          <span className="text-[11px]">
                            {formatPrice(item.price)} / unit
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <span className="font-display text-lg font-extrabold tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-lg text-xs"
                          onClick={() => handleReorderSingle(item)}
                        >
                          <RotateCw className="h-3 w-3" /> Buy Again
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Detailed Shipment Checkpoint Audit Log */}
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold">Shipment Milestone Log</h2>
                  <p className="text-xs text-muted-foreground">
                    Verified carrier scan history across fulfillment &amp; transit hubs
                  </p>
                </div>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {checkpoints.length} Checkpoints
                </Badge>
              </div>

              <ol className="relative space-y-6 border-l border-border pl-6">
                {checkpoints.map((cp, idx) => {
                  const reached = idx <= activeIndex;
                  const isCurrent = idx === activeIndex;
                  return (
                    <li key={cp.id} className="relative">
                      <span
                        className={cn(
                          "absolute -left-[33px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2",
                          reached
                            ? isDelivered
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-brand bg-brand text-white"
                            : "border-border bg-background"
                        )}
                      >
                        {reached && <CheckCircle2 className="h-3 w-3" />}
                      </span>

                      <div
                        className={cn(
                          "rounded-xl border p-4 transition-colors",
                          isCurrent
                            ? "border-brand/35 bg-brand/[0.04]"
                            : reached
                            ? "border-border/70 bg-muted/20"
                            : "border-dashed border-border/60 opacity-65"
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <p
                              className={cn(
                                "text-sm font-bold",
                                isCurrent ? "text-brand" : "text-foreground"
                              )}
                            >
                              {cp.title}
                            </p>
                            {isCurrent && !isDelivered && (
                              <Badge variant="brand" className="px-2 py-0 text-[10px]">
                                Current
                              </Badge>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                            <Clock className="h-3 w-3" /> {cp.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-foreground/80">
                          {cp.location} ·{" "}
                          <span className="font-mono text-muted-foreground">{cp.hubCode}</span>
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {cp.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Right Column: Destination, Tax Invoice, Support & Protection */}
          <div className="space-y-6 lg:col-span-5">
            {/* Delivery Address Card */}
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-base font-bold">
                  <MapPin className="h-4 w-4 text-brand" /> Delivery Destination
                </h2>
                <Badge variant="outline" className="text-[10px]">
                  Verified Address
                </Badge>
              </div>
              <div className="space-y-1.5 text-sm">
                <p className="font-semibold text-foreground">
                  {order.shippingAddress.fullName}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.address}
                  {order.shippingAddress.apartment
                    ? `, ${order.shippingAddress.apartment}`
                    : ""}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.postalCode}
                </p>
                <p className="text-muted-foreground">{order.shippingAddress.country}</p>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 text-xs text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-brand" />
                  <span>{order.shippingAddress.email}</span>
                </p>
                {order.shippingAddress.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-brand" />
                    <span>{order.shippingAddress.phone}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Official Tax Invoice & Financial Breakdown */}
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-base font-bold">
                  <FileText className="h-4 w-4 text-brand" /> Payment &amp; Tax Receipt
                </h2>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  <Printer className="h-3 w-3" /> PDF / Print
                </button>
              </div>

              <div className="space-y-2.5 text-sm tabular-nums">
                <div className="flex justify-between text-muted-foreground">
                  <span>Items Subtotal ({totalUnits})</span>
                  <span className="font-medium text-foreground">
                    {formatPrice(order.subtotal)}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Promo Discount ({order.promoCode || "PROMO"})</span>
                    <span className="font-semibold">-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping ({order.shippingMethod})</span>
                  <span className="font-medium text-foreground">
                    {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-medium text-foreground">{formatPrice(order.tax)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-display text-xl font-extrabold">
                  <span>Total Paid</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border bg-muted/40 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Method</span>
                  <span className="font-semibold text-foreground">{order.paymentMethod}</span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-muted-foreground">Invoice Status</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Settled &amp; Verified
                  </span>
                </div>
              </div>
            </div>

            {/* Concierge Support & Ecart Care Card */}
            <div className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold">
                    2-Year Ecart Care &amp; 30-Day Returns
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Every item in this shipment is covered by authenticity verification, express
                    replacement warranty, and instant prepaid returns.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <Dialog open={supportOpen} onOpenChange={setSupportOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full rounded-xl text-xs">
                      <HelpCircle className="h-3.5 w-3.5" /> Order Support
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Concierge Support · {order.id}</DialogTitle>
                      <DialogDescription>
                        Need to update delivery instructions, report an issue, or initiate a
                        30-day return? Our priority team responds within 2 hours.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSupportSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold">Topic</label>
                        <Select value={supportTopic} onValueChange={setSupportTopic}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="delivery">
                              Delivery Instructions / ETA
                            </SelectItem>
                            <SelectItem value="return">
                              Initiate 30-Day Free Return / Exchange
                            </SelectItem>
                            <SelectItem value="warranty">
                              Ecart Care Warranty Claim
                            </SelectItem>
                            <SelectItem value="invoice">
                              Custom VAT / Corporate Invoice
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Textarea
                        required
                        value={supportNote}
                        onChange={(e) => setSupportNote(e.target.value)}
                        placeholder="Describe how we can help with your shipment..."
                      />
                      <Button type="submit" variant="brand" className="w-full">
                        Submit Priority Request
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full rounded-xl text-xs"
                  onClick={() => {
                    setSupportTopic("return");
                    setSupportOpen(true);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Return Item
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
