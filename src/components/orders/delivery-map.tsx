"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  CheckCircle2,
  Copy,
  FastForward,
  MapPin,
  Navigation,
  Package,
  Radio,
  RotateCcw,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import type { Order, ShipmentCheckpoint } from "@/types";
import { ORDER_TIMELINE, getNextOrderStatus } from "@/lib/shipment";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DeliveryMapProps {
  order: Order;
  onAdvanceStatus?: (orderId: string) => void;
  compact?: boolean;
}

export function DeliveryMap({ order, onAdvanceStatus, compact = false }: DeliveryMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const courierRef = useRef<SVGGElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);

  const shipment = order.shipment;
  const checkpoints = useMemo(() => shipment?.checkpoints ?? [], [shipment]);
  const activeIndex = Math.max(0, ORDER_TIMELINE.indexOf(order.status));
  const nextStatus = getNextOrderStatus(order.status);

  const [selectedStop, setSelectedStop] = useState<ShipmentCheckpoint | null>(
    checkpoints[activeIndex] ?? checkpoints[0] ?? null
  );
  const [zoomed, setZoomed] = useState(false);

  // Sync selected stop when order status advances
  useEffect(() => {
    if (checkpoints[activeIndex]) {
      setSelectedStop(checkpoints[activeIndex]);
    }
  }, [activeIndex, checkpoints]);

  // Build smooth SVG path string across all 5 checkpoints (viewBox: 0 0 100 74)
  const fullPathD = useMemo(() => {
    if (checkpoints.length < 2) return "";
    return checkpoints
      .map((cp, idx) => {
        if (idx === 0) return `M ${cp.coords.x} ${cp.coords.y}`;
        const prev = checkpoints[idx - 1].coords;
        const midX = (prev.x + cp.coords.x) / 2;
        return `C ${midX} ${prev.y}, ${midX} ${cp.coords.y}, ${cp.coords.x} ${cp.coords.y}`;
      })
      .join(" ");
  }, [checkpoints]);

  const completedPathD = useMemo(() => {
    const reached = checkpoints.slice(0, Math.max(1, activeIndex + 1));
    if (reached.length < 2) return "";
    return reached
      .map((cp, idx) => {
        if (idx === 0) return `M ${cp.coords.x} ${cp.coords.y}`;
        const prev = reached[idx - 1].coords;
        const midX = (prev.x + cp.coords.x) / 2;
        return `C ${midX} ${prev.y}, ${midX} ${cp.coords.y}, ${cp.coords.x} ${cp.coords.y}`;
      })
      .join(" ");
  }, [checkpoints, activeIndex]);

  // GSAP animation: animate completed route draw-in + courier marker glide + pulse
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (activePathRef.current && completedPathD) {
        const len = activePathRef.current.getTotalLength();
        gsap.fromTo(
          activePathRef.current,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }
        );
      }

      const target = checkpoints[activeIndex]?.coords;
      if (courierRef.current && target) {
        gsap.to(courierRef.current, {
          attr: { transform: `translate(${target.x}, ${target.y})` },
          duration: 0.85,
          ease: "power3.out",
        });
      }
    }, mapRef);

    return () => ctx.revert();
  }, [activeIndex, checkpoints, completedPathD]);

  if (!shipment || checkpoints.length === 0) {
    return null;
  }

  const copyTracking = () => {
    navigator.clipboard.writeText(shipment.trackingNumber);
    toast.success("Tracking number copied", { description: shipment.trackingNumber });
  };

  const activeCoords = checkpoints[activeIndex]?.coords ?? checkpoints[0].coords;
  const viewBox = zoomed
    ? `${Math.max(0, activeCoords.x - 24)} ${Math.max(0, activeCoords.y - 18)} 48 36`
    : "0 0 100 74";

  const isDelivered = order.status === "Delivered";

  return (
    <div
      ref={mapRef}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      {/* Top Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={isDelivered ? "success" : "brand"} className="gap-1.5 px-2.5 py-1">
            {isDelivered ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <Radio className="h-3 w-3 animate-pulse" />
            )}
            {isDelivered ? "Delivered" : "Live Route Telemetry"}
          </Badge>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">Tracking:</span>
            <span className="font-mono font-bold text-foreground">{shipment.trackingNumber}</span>
            <button
              type="button"
              onClick={copyTracking}
              aria-label="Copy tracking number"
              className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Copy className="h-3 w-3" />
            </button>
          </div>

          <span className="hidden text-xs text-muted-foreground sm:inline">
            · {shipment.carrier} ({shipment.serviceLevel})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={() => setZoomed((z) => !z)}
          >
            {zoomed ? (
              <>
                <RotateCcw className="h-3 w-3" /> Full Route
              </>
            ) : (
              <>
                <Navigation className="h-3 w-3" /> Focus Courier
              </>
            )}
          </Button>

          {onAdvanceStatus && nextStatus && (
            <Button
              type="button"
              variant="brand"
              size="sm"
              className="h-8 text-xs"
              onClick={() => onAdvanceStatus(order.id)}
            >
              <FastForward className="h-3 w-3" />
              Simulate: {nextStatus}
            </Button>
          )}
        </div>
      </div>

      {/* Interactive SVG Vector Map Canvas */}
      <div
        className={cn(
          "relative w-full overflow-hidden bg-gradient-to-br from-slate-100 via-zinc-50 to-indigo-50/70 dark:from-zinc-950 dark:via-slate-950 dark:to-indigo-950/35",
          compact ? "h-[260px]" : "h-[330px] sm:h-[370px]"
        )}
      >
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full transition-all duration-700 ease-out"
        >
          <defs>
            <pattern id={`grid-${order.id}`} width="6" height="6" patternUnits="userSpaceOnUse">
              <path
                d="M 6 0 L 0 0 0 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.12"
                className="text-zinc-400/35 dark:text-zinc-600/30"
              />
            </pattern>
            <linearGradient id={`route-grad-${order.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* Topographic coordinate grid */}
          <rect width="100" height="74" fill={`url(#grid-${order.id})`} />

          {/* Subtle stylized regional silhouettes / transit zones */}
          <path
            d="M 4 22 Q 20 12, 38 18 T 74 16 T 96 28 L 96 64 Q 70 68, 45 62 T 6 58 Z"
            className="fill-indigo-500/[0.04] stroke-indigo-500/10 dark:fill-indigo-400/[0.05] dark:stroke-indigo-400/15"
            strokeWidth="0.25"
          />

          {/* Decorative highway contours */}
          <path
            d="M 0 46 Q 28 40, 50 50 T 100 42"
            fill="none"
            strokeWidth="0.2"
            strokeDasharray="1.2 1.2"
            className="stroke-zinc-400/30 dark:stroke-zinc-700/50"
          />

          {/* Planned full route (dashed) */}
          <path
            d={fullPathD}
            fill="none"
            strokeWidth="0.65"
            strokeDasharray="1.4 1.4"
            strokeLinecap="round"
            className="stroke-zinc-400/70 dark:stroke-zinc-600"
          />

          {/* Completed active route (animated solid gradient) */}
          {completedPathD && (
            <path
              ref={activePathRef}
              d={completedPathD}
              fill="none"
              stroke={`url(#route-grad-${order.id})`}
              strokeWidth="1.05"
              strokeLinecap="round"
            />
          )}

          {/* Hub & Checkpoint Nodes */}
          {checkpoints.map((cp, idx) => {
            const reached = idx <= activeIndex;
            const isCurrent = idx === activeIndex;
            const isSelected = selectedStop?.id === cp.id;

            return (
              <g
                key={cp.id}
                transform={`translate(${cp.coords.x}, ${cp.coords.y})`}
                onClick={() => setSelectedStop(cp)}
                className="cursor-pointer"
              >
                {/* Invisible generous hit target */}
                <circle r="4.5" fill="transparent" />

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    r="3.2"
                    fill="none"
                    strokeWidth="0.4"
                    className="stroke-brand/70"
                  />
                )}

                {/* Node dot */}
                <circle
                  r={isCurrent ? 1.8 : 1.45}
                  className={cn(
                    "transition-all duration-300",
                    reached
                      ? isDelivered
                        ? "fill-emerald-500 stroke-white dark:stroke-zinc-950"
                        : "fill-brand stroke-white dark:stroke-zinc-950"
                      : "fill-zinc-300 stroke-zinc-500 dark:fill-zinc-700 dark:stroke-zinc-500"
                  )}
                  strokeWidth="0.45"
                />

                {/* Hub Code Pill Label */}
                <g transform="translate(0, -4.2)">
                  <rect
                    x="-6.2"
                    y="-2.4"
                    width="12.4"
                    height="3.4"
                    rx="1.2"
                    className={cn(
                      "transition-colors",
                      isSelected
                        ? "fill-foreground"
                        : reached
                        ? "fill-white/95 stroke-zinc-300 dark:fill-zinc-900/95 dark:stroke-zinc-700"
                        : "fill-white/75 stroke-zinc-300/70 dark:fill-zinc-900/70 dark:stroke-zinc-800"
                    )}
                    strokeWidth="0.2"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    y="-0.7"
                    fontSize="1.65"
                    fontWeight="700"
                    className={cn(
                      "font-mono select-none",
                      isSelected ? "fill-background" : "fill-foreground"
                    )}
                  >
                    {cp.hubCode}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Animated Live Courier Beacon */}
          <g
            ref={courierRef}
            transform={`translate(${activeCoords.x}, ${activeCoords.y})`}
            className="pointer-events-none"
          >
            {!isDelivered && (
              <circle r="4.2" className="fill-brand/20 animate-ping" />
            )}
            <circle
              r="2.35"
              className={cn(
                "stroke-white dark:stroke-zinc-950",
                isDelivered ? "fill-emerald-500" : "fill-brand"
              )}
              strokeWidth="0.55"
            />
          </g>
        </svg>

        {/* Bottom-Left Selected Checkpoint Floating HUD */}
        {selectedStop && (
          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col justify-between gap-2 rounded-xl border border-border/80 bg-background/90 p-3 shadow-lg backdrop-blur-md sm:right-auto sm:max-w-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">{selectedStop.title}</p>
                  <p className="text-[11px] text-muted-foreground">{selectedStop.location}</p>
                </div>
              </div>
              <Badge variant="outline" className="shrink-0 font-mono text-[10px]">
                {selectedStop.timestamp}
              </Badge>
            </div>
            <p className="text-[11px] leading-snug text-muted-foreground">
              {selectedStop.description}
            </p>
          </div>
        )}

        {/* Top-Right Destination Chip */}
        <div className="absolute right-3 top-3 hidden rounded-xl border border-border/80 bg-background/90 px-3 py-2 text-[11px] shadow-md backdrop-blur-md sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Destination
          </p>
          <p className="font-semibold text-foreground">{shipment.destinationLabel}</p>
        </div>
      </div>

      {/* Bottom Courier & Telemetry Strip */}
      <div className="grid gap-3 border-t bg-muted/25 px-4 py-3 text-xs sm:grid-cols-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Truck className="h-4 w-4 shrink-0 text-brand" />
          <div>
            <p className="text-[11px] text-muted-foreground">Assigned Courier</p>
            <p className="font-semibold text-foreground">
              {shipment.courierName} · {shipment.courierVehicle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <Package className="h-4 w-4 shrink-0 text-brand" />
          <div>
            <p className="text-[11px] text-muted-foreground">Parcel Origin & Weight</p>
            <p className="font-semibold text-foreground">
              {shipment.originHub} · {shipment.weightKg} kg
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 sm:justify-end">
          <div className="sm:text-right">
            <p className="text-[11px] text-muted-foreground">Estimated Arrival</p>
            <p className="font-semibold text-emerald-600 dark:text-emerald-400">
              {isDelivered ? `Delivered (${order.estimatedDelivery})` : order.estimatedDelivery}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
