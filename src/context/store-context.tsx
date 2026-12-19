"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
} from "firebase/firestore";
import { toast } from "sonner";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { PROMO_CODES } from "@/data/catalog";
import { SEEDED_ORDERS } from "@/data/seed-orders";
import { STORAGE_KEYS, safeRead, safeWrite } from "@/lib/storage";
import {
  advanceOrderLifecycle,
  buildShipmentInfo,
  ensureOrderShipment,
} from "@/lib/shipment";
import type {
  CartItem,
  Order,
  Product,
  ProductReview,
  PromoCode,
  ShippingAddress,
  UserProfile,
} from "@/types";
import { generateOrderId } from "@/lib/utils";

interface StoreContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  cart: CartItem[];
  wishlist: Product[];
  orders: Order[];
  cartCount: number;
  subtotal: number;
  discount: number;
  appliedPromo: PromoCode | null;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  customReviews: Record<number, ProductReview[]>;
  addToCart: (
    product: Product,
    options?: { quantity?: number; color?: string; size?: string; openDrawer?: boolean }
  ) => void;
  updateQuantity: (productId: number, delta: number, color?: string, size?: string) => void;
  removeFromCart: (productId: number, color?: string, size?: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: number) => boolean;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
  placeOrder: (params: {
    shippingAddress: ShippingAddress;
    shippingMethod: "standard" | "express" | "overnight";
    shippingFee: number;
    paymentMethod: Order["paymentMethod"];
    itemsOverride?: CartItem[];
    subtotalOverride?: number;
    discountOverride?: number;
    promoCodeOverride?: string;
    orderIdOverride?: string;
  }) => Promise<Order>;
  advanceOrderStatus: (orderId: string) => void;
  getOrderById: (orderId: string) => Order | undefined;
  addProductReview: (productId: number, review: Omit<ProductReview, "id" | "date" | "verified" | "helpful">) => void;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [customReviews, setCustomReviews] = useState<Record<number, ProductReview[]>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Hydrate client state
  useEffect(() => {
    setCart(safeRead<CartItem[]>(STORAGE_KEYS.cart, []));
    setWishlist(safeRead<Product[]>(STORAGE_KEYS.wishlist, []));
    const storedOrders = safeRead<Order[]>(STORAGE_KEYS.orders, SEEDED_ORDERS);
    setOrders(storedOrders.map(ensureOrderShipment));
    setAppliedPromo(safeRead<PromoCode | null>(STORAGE_KEYS.promo, null));
    setCustomReviews(safeRead<Record<number, ProductReview[]>>(STORAGE_KEYS.reviews, {}));
    const storedDemo = safeRead<UserProfile | null>(STORAGE_KEYS.demoUser, null);
    if (storedDemo) {
      setUser(storedDemo);
    }
    setHydrated(true);
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.cart, cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.orders, orders);
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.promo, appliedPromo);
  }, [appliedPromo, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.reviews, customReviews);
  }, [customReviews, hydrated]);

  // Global keyboard shortcut Cmd/Ctrl + K for search palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const profile: UserProfile = {
          uid: fbUser.uid,
          displayName: fbUser.displayName || fbUser.email?.split("@")[0] || "Member",
          email: fbUser.email || "",
          photoURL: fbUser.photoURL || undefined,
          provider: "firebase",
          memberSince: fbUser.metadata.creationTime || new Date().toISOString(),
        };
        setUser(profile);
        safeWrite(STORAGE_KEYS.demoUser, null);

        // Best-effort Firestore order hydration
        if (db) {
          try {
            const snap = await getDocs(collection(db, "userOrder", fbUser.uid, "orders"));
            const remoteOrders = snap.docs
              .map((d) => d.data() as Partial<Order>)
              .filter((o) => Boolean(o.id && o.items)) as Order[];
            if (remoteOrders.length) {
              setOrders((prev) => {
                const seen = new Set(prev.map((p) => p.id));
                const merged = [...prev];
                remoteOrders.forEach((ro) => {
                  if (!seen.has(ro.id)) merged.unshift(ro);
                });
                return merged;
              });
            }
          } catch {
            // Firestore rules may reject in unauthenticated test setups; silently keep local state
          }
        }
      } else {
        const storedDemo = safeRead<UserProfile | null>(STORAGE_KEYS.demoUser, null);
        setUser(storedDemo);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const syncCartDoc = useCallback(
    async (nextCart: CartItem[]) => {
      if (!user || user.isDemo || !db) return;
      try {
        await setDoc(doc(db, "userCarts", user.uid), {
          items: nextCart,
          updatedAt: Date.now(),
        });
      } catch {
        // ignore Firestore sync failures gracefully
      }
    },
    [user]
  );

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (subtotal < appliedPromo.minSubtotal) return 0;
    if (appliedPromo.type === "percent") {
      return Math.round((subtotal * appliedPromo.value) / 100);
    }
    if (appliedPromo.type === "fixed") {
      return Math.min(subtotal, appliedPromo.value);
    }
    return 0;
  }, [appliedPromo, subtotal]);

  const addToCart = useCallback(
    (
      product: Product,
      options?: { quantity?: number; color?: string; size?: string; openDrawer?: boolean }
    ) => {
      const qty = options?.quantity ?? 1;
      const color = options?.color ?? product.colors[0]?.name;
      const size = options?.size ?? product.sizes?.[0];

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.id === product.id && i.selectedColor === color && i.selectedSize === size
        );
        let next: CartItem[];
        if (existingIndex > -1) {
          next = prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: Math.min(product.stock, item.quantity + qty) }
              : item
          );
        } else {
          next = [
            ...prev,
            {
              id: product.id,
              name: product.name,
              shortName: product.shortName,
              brand: product.brand,
              imageUrl: product.imageUrl,
              price: product.price,
              originalPrice: product.originalPrice,
              category: product.category,
              quantity: Math.min(product.stock, qty),
              selectedColor: color,
              selectedSize: size,
              stock: product.stock,
            },
          ];
        }
        syncCartDoc(next);
        return next;
      });

      toast.success(`Added to bag`, {
        description: `${product.shortName}${size ? ` · ${size}` : ""}${color ? ` · ${color}` : ""}`,
        action: {
          label: "View Bag",
          onClick: () => setIsCartOpen(true),
        },
      });

      if (options?.openDrawer) {
        setIsCartOpen(true);
      }
    },
    [syncCartDoc]
  );

  const updateQuantity = useCallback(
    (productId: number, delta: number, color?: string, size?: string) => {
      setCart((prev) => {
        const next = prev
          .map((item) => {
            if (
              item.id === productId &&
              item.selectedColor === color &&
              item.selectedSize === size
            ) {
              const updated = item.quantity + delta;
              if (updated <= 0) return null;
              return { ...item, quantity: Math.min(item.stock, updated) };
            }
            return item;
          })
          .filter(Boolean) as CartItem[];
        syncCartDoc(next);
        return next;
      });
    },
    [syncCartDoc]
  );

  const removeFromCart = useCallback(
    (productId: number, color?: string, size?: string) => {
      setCart((prev) => {
        const next = prev.filter(
          (i) => !(i.id === productId && i.selectedColor === color && i.selectedSize === size)
        );
        syncCartDoc(next);
        return next;
      });
      toast("Removed item from bag");
    },
    [syncCartDoc]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
    if (user && !user.isDemo && db) {
      deleteDoc(doc(db, "userCarts", user.uid)).catch(() => {});
    }
  }, [user]);

  const toggleWishlist = useCallback((product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        toast("Removed from wishlist", { description: product.shortName });
        return prev.filter((p) => p.id !== product.id);
      }
      toast.success("Saved to wishlist", { description: product.shortName });
      return [product, ...prev];
    });
  }, []);

  const isInWishlist = useCallback(
    (productId: number) => wishlist.some((p) => p.id === productId),
    [wishlist]
  );

  const applyPromoCode = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      const promo = PROMO_CODES.find((p) => p.code === normalized);
      if (!promo) {
        toast.error("Invalid promo code", {
          description: "Try ECART10, WELCOME20, or FREESHIP.",
        });
        return false;
      }
      if (subtotal < promo.minSubtotal) {
        toast.error(`Minimum subtotal of $${promo.minSubtotal} required for ${promo.code}`);
        return false;
      }
      setAppliedPromo(promo);
      toast.success(`Code ${promo.code} applied`, { description: promo.description });
      return true;
    },
    [subtotal]
  );

  const removePromoCode = useCallback(() => {
    setAppliedPromo(null);
    toast("Promo code removed");
  }, []);

  const placeOrder = useCallback(
    async ({
      shippingAddress,
      shippingMethod,
      shippingFee,
      paymentMethod,
      itemsOverride,
      subtotalOverride,
      discountOverride,
      promoCodeOverride,
      orderIdOverride,
    }: {
      shippingAddress: ShippingAddress;
      shippingMethod: "standard" | "express" | "overnight";
      shippingFee: number;
      paymentMethod: Order["paymentMethod"];
      itemsOverride?: CartItem[];
      subtotalOverride?: number;
      discountOverride?: number;
      promoCodeOverride?: string;
      orderIdOverride?: string;
    }): Promise<Order> => {
      const orderItems = itemsOverride ?? [...cart];
      const orderSubtotal = subtotalOverride ?? subtotal;
      const orderDiscount = discountOverride ?? discount;
      const effectiveShipping = appliedPromo?.type === "shipping" ? 0 : shippingFee;
      const taxable = Math.max(0, orderSubtotal - orderDiscount);
      const tax = Number((taxable * 0.08).toFixed(2));
      const total = Number((taxable + effectiveShipping + tax).toFixed(2));
      const daysAhead = shippingMethod === "overnight" ? 1 : shippingMethod === "express" ? 3 : 6;
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + daysAhead);

      const orderId = orderIdOverride || generateOrderId();
      const createdAt = new Date().toISOString();
      const newOrder: Order = {
        id: orderId,
        createdAt,
        estimatedDelivery: estDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        status: "Confirmed",
        paymentMethod,
        shippingMethod,
        subtotal: orderSubtotal,
        discount: orderDiscount,
        shippingFee: effectiveShipping,
        tax,
        total,
        promoCode: promoCodeOverride ?? appliedPromo?.code,
        items: orderItems,
        shippingAddress,
        shipment: buildShipmentInfo({
          orderId,
          createdAt,
          shippingAddress,
          shippingMethod,
          items: orderItems,
          currentStatus: "Confirmed",
        }),
      };

      setOrders((prev) => {
        if (prev.some((o) => o.id === newOrder.id)) return prev;
        return [newOrder, ...prev];
      });

      if (user && !user.isDemo && db) {
        try {
          await setDoc(doc(db, "userOrder", user.uid, "orders", newOrder.id), newOrder);
        } catch {
          // graceful local persistence
        }
      }

      clearCart();
      return newOrder;
    },
    [appliedPromo, cart, clearCart, discount, subtotal, user]
  );

  const advanceOrderStatus = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        const updated = advanceOrderLifecycle(ord);
        toast.success(`Shipment updated: ${updated.status}`, {
          description: `${updated.id} · ${
            updated.shipment?.checkpoints.find((c) => c.stage === updated.status)?.location || ""
          }`,
        });
        return updated;
      })
    );
  }, []);

  const getOrderById = useCallback(
    (orderId: string) => orders.find((o) => o.id === orderId),
    [orders]
  );

  const addProductReview = useCallback(
    (
      productId: number,
      review: Omit<ProductReview, "id" | "date" | "verified" | "helpful">
    ) => {
      const entry: ProductReview = {
        ...review,
        id: `rev-${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
        verified: true,
        helpful: 0,
      };
      setCustomReviews((prev) => ({
        ...prev,
        [productId]: [entry, ...(prev[productId] || [])],
      }));
      toast.success("Review published", { description: "Thank you for sharing your feedback." });
    },
    []
  );

  const signInEmail = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      const demo: UserProfile = {
        uid: "demo-user",
        displayName: email.split("@")[0],
        email,
        isDemo: true,
        provider: "demo",
        memberSince: new Date().toISOString(),
      };
      setUser(demo);
      safeWrite(STORAGE_KEYS.demoUser, demo);
      toast.success("Signed in (Demo Mode)", { description: `Welcome back, ${demo.displayName}!` });
      return;
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    toast.success("Welcome back!", { description: cred.user.displayName || cred.user.email || "" });
  }, []);

  const signUpEmail = useCallback(async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      const demo: UserProfile = {
        uid: `demo-${Date.now()}`,
        displayName: name,
        email,
        isDemo: true,
        provider: "demo",
        memberSince: new Date().toISOString(),
      };
      setUser(demo);
      safeWrite(STORAGE_KEYS.demoUser, demo);
      toast.success("Account created (Demo Mode)", { description: `Welcome to Ecart, ${name}!` });
      return;
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    if (db) {
      try {
        const userRef = doc(db, "users", cred.user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          await setDoc(userRef, { displayName: name, email, createdAt: Date.now() });
        }
      } catch {
        // ignore rules error
      }
    }
    setUser({
      uid: cred.user.uid,
      displayName: name,
      email,
      provider: "firebase",
      memberSince: new Date().toISOString(),
    });
    toast.success("Account created!", { description: `Welcome to Ecart, ${name}.` });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error("Google Sign-In requires Firebase credentials in .env.local.");
    }
    const cred = await signInWithPopup(auth, googleProvider);
    toast.success("Signed in with Google", {
      description: cred.user.displayName || cred.user.email || "",
    });
  }, []);

  const signInDemo = useCallback(() => {
    const demo: UserProfile = {
      uid: "demo-alex-rivera",
      displayName: "Alex Rivera",
      email: "alex.rivera@ecart.dev",
      isDemo: true,
      provider: "demo",
      memberSince: "2026-01-14T00:00:00.000Z",
    };
    setUser(demo);
    safeWrite(STORAGE_KEYS.demoUser, demo);
    toast.success("Signed in as Alex Rivera", {
      description: "Full demo account active with sample order history.",
    });
  }, []);

  const signOut = useCallback(async () => {
    if (auth && isFirebaseConfigured && user && !user.isDemo) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    safeWrite(STORAGE_KEYS.demoUser, null);
    toast("Signed out safely");
  }, [user]);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        wishlist,
        orders,
        cartCount,
        subtotal,
        discount,
        appliedPromo,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        customReviews,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        applyPromoCode,
        removePromoCode,
        placeOrder,
        advanceOrderStatus,
        getOrderById,
        addProductReview,
        signInEmail,
        signUpEmail,
        signInWithGoogle,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
