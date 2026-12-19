export const STORAGE_KEYS = {
  cart: "ecart_v2_cart",
  wishlist: "ecart_v2_wishlist",
  orders: "ecart_v2_orders",
  demoUser: "ecart_v2_demo_user",
  promo: "ecart_v2_promo",
  reviews: "ecart_v2_reviews",
  pendingStripeOrder: "ecart_pending_stripe_order",
} as const;

export function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeWrite<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}
