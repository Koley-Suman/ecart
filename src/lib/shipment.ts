import type {
  CartItem,
  Order,
  OrderStatus,
  ShipmentCheckpoint,
  ShipmentInfo,
  ShippingAddress,
} from "@/types";

export const ORDER_TIMELINE: OrderStatus[] = [
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const CARRIER_BY_METHOD: Record<
  Order["shippingMethod"],
  { carrier: string; serviceLevel: string; courierVehicle: string }
> = {
  standard: {
    carrier: "Ecart Ground Logistics",
    serviceLevel: "Standard Tracked Parcel",
    courierVehicle: "Electric Van #EC-408",
  },
  express: {
    carrier: "Ecart Air Express",
    serviceLevel: "2-Day Priority Air",
    courierVehicle: "Express Sprinter #EX-219",
  },
  overnight: {
    carrier: "Ecart Direct Jet",
    serviceLevel: "Next-Day Priority Direct",
    courierVehicle: "Priority Courier #PR-104",
  },
};

const COURIER_NAMES = [
  "Maya Lin",
  "Devon Brooks",
  "Carlos Mendez",
  "Priya Patel",
];

/** Generates a deterministic tracking code from an order ID or timestamp. */
export function generateTrackingNumber(seed?: string): string {
  const digits = seed
    ? seed.replace(/\D/g, "").slice(-6).padStart(6, "4")
    : String(Math.floor(100000 + Math.random() * 900000));
  return `EC-TRK-${digits}`;
}

/** Builds a 5-stop shipment route from Ecart Fulfillment Hub to the buyer's address. */
export function buildShipmentInfo(params: {
  orderId: string;
  createdAt: string;
  shippingAddress: ShippingAddress;
  shippingMethod: Order["shippingMethod"];
  items: CartItem[];
  currentStatus?: OrderStatus;
}): ShipmentInfo {
  const {
    orderId,
    createdAt,
    shippingAddress,
    shippingMethod,
    items,
    currentStatus = "Confirmed",
  } = params;

  const carrierMeta = CARRIER_BY_METHOD[shippingMethod];
  const destinationCity = `${shippingAddress.city}${
    shippingAddress.state ? `, ${shippingAddress.state}` : ""
  }`;
  const baseDate = new Date(createdAt);

  const addHours = (h: number) => {
    const d = new Date(baseDate.getTime() + h * 60 * 60 * 1000);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const activeIdx = ORDER_TIMELINE.indexOf(currentStatus);

  const checkpoints: ShipmentCheckpoint[] = [
    {
      id: "cp-confirmed",
      stage: "Confirmed",
      title: "Order Confirmed & Verified",
      location: "San Francisco Fulfillment HQ, CA",
      hubCode: "SFO-01",
      timestamp: activeIdx >= 0 ? addHours(0) : "Pending",
      description: "Payment authorized and inventory reserved at primary fulfillment hub.",
      coords: { x: 12, y: 54 },
    },
    {
      id: "cp-processing",
      stage: "Processing",
      title: "Quality Checked & Packed",
      location: "Oakland Automated Sort Hub, CA",
      hubCode: "OAK-04",
      timestamp: activeIdx >= 1 ? addHours(4) : "Estimated +4h",
      description: "Barcode sealed, anti-tamper packaged, and assigned to carrier manifest.",
      coords: { x: 33, y: 36 },
    },
    {
      id: "cp-shipped",
      stage: "Shipped",
      title: "In Transit via Regional Corridor",
      location: "Regional Air & Freight Gateway",
      hubCode: "RGN-09",
      timestamp: activeIdx >= 2 ? addHours(18) : "Scheduled",
      description: `Departed hub on ${carrierMeta.carrier} line-haul route.`,
      coords: { x: 56, y: 61 },
    },
    {
      id: "cp-out",
      stage: "Out for Delivery",
      title: "Out for Local Delivery",
      location: `${shippingAddress.city} Last-Mile Station`,
      hubCode: `${shippingAddress.city.slice(0, 3).toUpperCase()}-LM`,
      timestamp: activeIdx >= 3 ? addHours(36) : "Scheduled",
      description: "Loaded onto electric courier van; live GPS telemetry active.",
      coords: { x: 76, y: 40 },
    },
    {
      id: "cp-delivered",
      stage: "Delivered",
      title: "Delivered to Doorstep",
      location: `${shippingAddress.address}, ${destinationCity}`,
      hubCode: "DEST",
      timestamp: activeIdx >= 4 ? addHours(41) : "Upon Arrival",
      description: "Handed directly to recipient / verified safe doorstep drop.",
      coords: { x: 90, y: 48 },
    },
  ];

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const weightKg = Number(Math.max(0.4, totalQty * 0.65).toFixed(1));
  const courierIndex = Math.abs(orderId.charCodeAt(orderId.length - 1)) % COURIER_NAMES.length;

  return {
    trackingNumber: generateTrackingNumber(orderId),
    carrier: carrierMeta.carrier,
    serviceLevel: carrierMeta.serviceLevel,
    originHub: "San Francisco HQ (SFO-01)",
    destinationLabel: destinationCity,
    weightKg,
    courierName: COURIER_NAMES[courierIndex],
    courierVehicle: carrierMeta.courierVehicle,
    checkpoints,
  };
}

/** Ensures any persisted order (including legacy ones) always has valid shipment map data. */
export function ensureOrderShipment(order: Order): Order {
  if (order.shipment?.checkpoints?.length) {
    return order;
  }
  return {
    ...order,
    shipment: buildShipmentInfo({
      orderId: order.id,
      createdAt: order.createdAt,
      shippingAddress: order.shippingAddress,
      shippingMethod: order.shippingMethod,
      items: order.items,
      currentStatus: order.status,
    }),
  };
}

/** Returns the next status along the delivery lifecycle, or null if already Delivered. */
export function getNextOrderStatus(status: OrderStatus): OrderStatus | null {
  const idx = ORDER_TIMELINE.indexOf(status);
  if (idx === -1 || idx >= ORDER_TIMELINE.length - 1) return null;
  return ORDER_TIMELINE[idx + 1];
}

/** Advances an order one step forward and updates the checkpoint timestamp cleanly. */
export function advanceOrderLifecycle(order: Order): Order {
  const ensured = ensureOrderShipment(order);
  const nextStatus = getNextOrderStatus(ensured.status);
  if (!nextStatus || !ensured.shipment) return ensured;

  const nowStamp = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const updatedCheckpoints = ensured.shipment.checkpoints.map((cp) =>
    cp.stage === nextStatus ? { ...cp, timestamp: nowStamp } : cp
  );

  return {
    ...ensured,
    status: nextStatus,
    shipment: {
      ...ensured.shipment,
      checkpoints: updatedCheckpoints,
    },
  };
}
