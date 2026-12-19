import type { Order } from "@/types";
import { buildShipmentInfo } from "@/lib/shipment";

const orderOneItems = [
  {
    id: 13,
    name: "SONY ULT WEAR Noise Cancelling Over-Ear Bluetooth Headset with Massive Bass (Black)",
    shortName: "Sony ULT WEAR",
    brand: "Sony",
    imageUrl:
      "https://rukminim2.flixcart.com/image/416/416/xif0q/headphone/m/c/v/wh-ult900n-sony-original-imahf82ahfgazhbz.jpeg?q=70&crop=false",
    price: 199,
    originalPrice: 279,
    category: "Headset" as const,
    quantity: 1,
    selectedColor: "Matte Black",
    stock: 15,
  },
  {
    id: 14,
    slug: "ecart-air-pro-anc-earbuds",
    name: "Ecart Air Pro Spatial ANC Wireless Earbuds with Wireless Charging Case",
    shortName: "Ecart Air Pro ANC",
    brand: "Ecart Lab",
    imageUrl: "/photos/earphone1.png",
    price: 89,
    originalPrice: 129,
    category: "Earphones" as const,
    quantity: 1,
    selectedColor: "Titanium Silver",
    stock: 19,
  },
];

const orderOneAddress = {
  fullName: "Alex Rivera",
  email: "alex.rivera@ecart.dev",
  phone: "+1 (415) 555-0192",
  address: "742 Market Street",
  apartment: "Suite 4B",
  city: "Austin",
  state: "TX",
  postalCode: "78701",
  country: "United States",
};

const orderTwoItems = [
  {
    id: 8,
    name: "Apple Watch SE GPS (2nd Gen) Heart Rate, Crash Detection & Sleep Tracking (Starlight, 44mm)",
    shortName: "Apple Watch SE 2",
    brand: "Apple",
    imageUrl:
      "https://rukminim2.flixcart.com/image/416/416/xif0q/smartwatch/i/o/6/-original-imaghxghyggtah94.jpeg?q=70&crop=false",
    price: 269,
    originalPrice: 329,
    category: "Watch" as const,
    quantity: 1,
    selectedColor: "Starlight",
    selectedSize: "44mm",
    stock: 16,
  },
];

const orderTwoAddress = {
  fullName: "Alex Rivera",
  email: "alex.rivera@ecart.dev",
  phone: "+1 (415) 555-0192",
  address: "215 West 28th Street",
  apartment: "Apt 9A",
  city: "New York",
  state: "NY",
  postalCode: "10001",
  country: "United States",
};

export const SEEDED_ORDERS: Order[] = [
  {
    id: "EC-2026-849310",
    createdAt: "2026-12-17T10:15:00.000Z",
    estimatedDelivery: "Today by 6:00 PM",
    status: "Out for Delivery",
    paymentMethod: "Stripe Card",
    shippingMethod: "express",
    subtotal: 288,
    discount: 29,
    shippingFee: 0,
    tax: 20.72,
    total: 279.72,
    promoCode: "ECART10",
    items: orderOneItems.map(({ ...item }) => ({
      id: item.id,
      name: item.name,
      shortName: item.shortName,
      brand: item.brand,
      imageUrl: item.imageUrl,
      price: item.price,
      originalPrice: item.originalPrice,
      category: item.category,
      quantity: item.quantity,
      selectedColor: item.selectedColor,
      stock: item.stock,
    })),
    shippingAddress: orderOneAddress,
    shipment: buildShipmentInfo({
      orderId: "EC-2026-849310",
      createdAt: "2026-12-17T10:15:00.000Z",
      shippingAddress: orderOneAddress,
      shippingMethod: "express",
      items: orderOneItems,
      currentStatus: "Out for Delivery",
    }),
  },
  {
    id: "EC-2026-481204",
    createdAt: "2026-11-28T14:22:00.000Z",
    estimatedDelivery: "Dec 2, 2026",
    status: "Delivered",
    paymentMethod: "Stripe Card",
    shippingMethod: "express",
    subtotal: 269,
    discount: 20,
    shippingFee: 0,
    tax: 19.92,
    total: 268.92,
    promoCode: "WELCOME20",
    items: orderTwoItems,
    shippingAddress: orderTwoAddress,
    shipment: buildShipmentInfo({
      orderId: "EC-2026-481204",
      createdAt: "2026-11-28T14:22:00.000Z",
      shippingAddress: orderTwoAddress,
      shippingMethod: "express",
      items: orderTwoItems,
      currentStatus: "Delivered",
    }),
  },
];
