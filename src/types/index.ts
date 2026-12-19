export type CategorySlug =
  | "Earphones"
  | "Phone"
  | "Watch"
  | "Sneakers"
  | "Headset"
  | "Womens"
  | "Mens"
  | "Lifestyle";

export interface CategoryMeta {
  id: number;
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  imageUrl: string;
  accentGradient: string;
  badgeColor: string;
  surfaceClass: string;
  watermarkText: string;
  watermarkClass: string;
  titleClass: string;
  taglineClass: string;
  ctaClass: string;
  glowClass: string;
  itemCount: number;
  layout?: "wide" | "tall" | "standard";
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductReview {
  id: string;
  author: string;
  role?: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  helpful: number;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  shortName: string;
  brand: string;
  category: CategorySlug;
  imageUrl: string;
  gallery: string[];
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  stock: number;
  badge?: "Best Seller" | "New Arrival" | "Flash Deal" | "Limited Edition" | "Staff Pick";
  featured?: boolean;
  trending?: boolean;
  description: string;
  highlights: string[];
  specs: Record<string, string>;
  colors: ProductColor[];
  sizes?: string[];
  reviews: ProductReview[];
  warranty: string;
  deliveryDays: string;
}

export interface CartItem {
  id: number;
  name: string;
  shortName: string;
  brand: string;
  imageUrl: string;
  price: number;
  originalPrice: number;
  category: CategorySlug;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  stock: number;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type OrderStatus =
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered";

export interface ShipmentCheckpoint {
  id: string;
  stage: OrderStatus;
  title: string;
  location: string;
  hubCode: string;
  timestamp: string;
  description: string;
  /** Normalized map coordinates in 0..100 SVG viewBox space */
  coords: { x: number; y: number };
}

export interface ShipmentInfo {
  trackingNumber: string;
  carrier: string;
  serviceLevel: string;
  originHub: string;
  destinationLabel: string;
  weightKg: number;
  courierName: string;
  courierVehicle: string;
  checkpoints: ShipmentCheckpoint[];
}

export interface Order {
  id: string;
  createdAt: string;
  estimatedDelivery: string;
  status: OrderStatus;
  paymentMethod: "Stripe Card" | "Stripe Link" | "Stripe Checkout" | "Demo Instant Checkout";
  shippingMethod: "standard" | "express" | "overnight";
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  promoCode?: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  shipment?: ShipmentInfo;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  isDemo?: boolean;
  provider?: "firebase" | "google" | "demo";
  memberSince?: string;
}

export interface PromoCode {
  code: string;
  description: string;
  type: "percent" | "fixed" | "shipping";
  value: number;
  minSubtotal: number;
}
