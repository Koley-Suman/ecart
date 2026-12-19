"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { Product } from "@/types";
import { getRelatedProducts } from "@/data/catalog";
import { useStore } from "@/context/store-context";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn, formatDate, formatPrice, getDiscountPercent } from "@/lib/utils";
import { toast } from "sonner";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isInWishlist, customReviews, addProductReview } = useStore();

  const gallery = product.gallery.length > 0 ? product.gallery : [product.imageUrl];
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || "");
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [zip, setZip] = useState("");
  const [etaMessage, setEtaMessage] = useState<string | null>(null);

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  const wishlisted = isInWishlist(product.id);
  const discountPct = getDiscountPercent(product.price, product.originalPrice);
  const related = useMemo(() => getRelatedProducts(product, 4), [product]);
  const allReviews = useMemo(
    () => [...(customReviews[product.id] || []), ...product.reviews],
    [customReviews, product]
  );

  const handleCheckDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (zip.trim().length < 4) {
      toast.error("Enter a valid postal / ZIP code.");
      return;
    }
    const target = new Date();
    target.setDate(target.getDate() + 2);
    setEtaMessage(
      `Express delivery available to ${zip.trim()} by ${target.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })}.`
    );
  };

  const handleBuyNow = () => {
    addToCart(product, {
      quantity,
      color: selectedColor,
      size: selectedSize || undefined,
      openDrawer: false,
    });
    router.push("/checkout");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      toast.error("Please fill out your name, headline, and review.");
      return;
    }
    addProductReview(product.id, {
      author: reviewAuthor.trim(),
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      rating: reviewRating,
    });
    setReviewAuthor("");
    setReviewTitle("");
    setReviewComment("");
    setReviewRating(5);
  };

  return (
    <div className="container py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/categories/${product.category}`} className="hover:text-foreground">
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{product.shortName}</span>
      </nav>

      {/* Main Split Showcase */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Interactive Gallery */}
        <div className="lg:col-span-6">
          <div className="sticky top-24 space-y-4">
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border bg-zinc-100 p-8 dark:bg-zinc-900">
              <div
                className={cn(
                  "flex h-full w-full items-center justify-center rounded-2xl p-4",
                  activeImage.startsWith("http") && "bg-white shadow-sm dark:bg-zinc-100"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeImage}
                  alt={product.name}
                  className={cn(
                    "h-full w-full object-contain drop-shadow-xl transition-transform duration-500 hover:scale-105",
                    activeImage.startsWith("http") && "mix-blend-multiply"
                  )}
                />
              </div>
              {product.badge && (
                <Badge className="absolute left-5 top-5 px-3 py-1">{product.badge}</Badge>
              )}
              {discountPct > 0 && (
                <Badge variant="success" className="absolute right-5 top-5 px-3 py-1">
                  -{discountPct}%
                </Badge>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={cn(
                      "flex aspect-square items-center justify-center overflow-hidden rounded-xl border bg-muted/50 p-2.5 transition-all",
                      activeImage === img
                        ? "border-brand ring-2 ring-brand/25"
                        : "hover:border-foreground/30"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Buy Box & Metadata */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="font-semibold uppercase tracking-wider">
              {product.brand}
            </Badge>
            <span className="font-mono text-muted-foreground">SKU: {product.sku}</span>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              In Stock ({product.stock})
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
            {product.name}
          </h1>

          {/* Rating Summary */}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <div className="inline-flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-4 w-4",
                    i < Math.round(product.rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-muted-foreground/30"
                  )}
                />
              ))}
              <span className="ml-1 font-bold">{product.rating}</span>
            </div>
            <span className="text-muted-foreground">
              {product.reviewCount + (customReviews[product.id]?.length || 0)} verified ratings
            </span>
          </div>

          {/* Pricing Block */}
          <div className="mt-6 rounded-2xl border bg-muted/35 p-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold tracking-tight">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {discountPct > 0 && (
                <Badge variant="success" className="text-xs">
                  Save {formatPrice(product.originalPrice - product.price)} ({discountPct}%)
                </Badge>
              )}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Or 4 interest-free payments of{" "}
              <strong className="text-foreground">{formatPrice(product.price / 4)}</strong> with
              Ecart Pay · Taxes calculated at checkout.
            </p>
          </div>

          {/* Color Selector */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Finish: <span className="text-foreground">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                      selectedColor === c.name
                        ? "border-brand bg-brand/10 ring-2 ring-brand/20"
                        : "hover:border-foreground/35"
                    )}
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    >
                      {selectedColor === c.name && (
                        <Check className="h-2.5 w-2.5 text-white mix-blend-difference" />
                      )}
                    </span>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Select Size / Capacity
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "min-w-[60px] rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all",
                      selectedSize === size
                        ? "border-brand bg-brand text-brand-foreground shadow-sm"
                        : "bg-background hover:border-foreground/40"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Action Buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="inline-flex h-12 items-center justify-between rounded-xl border bg-background px-1 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-muted"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-display text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                aria-label="Increase quantity"
                className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-muted"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              variant="brand"
              size="lg"
              className="h-12 flex-1"
              onClick={() =>
                addToCart(product, {
                  quantity,
                  color: selectedColor,
                  size: selectedSize || undefined,
                  openDrawer: true,
                })
              }
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              Add to Bag · {formatPrice(product.price * quantity)}
            </Button>

            <Button
              variant="outline"
              size="icon"
              className="h-12 w-12 shrink-0 rounded-xl"
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
            >
              <Heart className={cn("h-5 w-5", wishlisted && "fill-rose-500 text-rose-500")} />
            </Button>
          </div>

          <Button
            variant="default"
            size="lg"
            className="mt-3 h-12 w-full"
            onClick={handleBuyNow}
          >
            <Zap className="h-4 w-4 fill-current" />
            Express Buy Now
          </Button>

          {/* Delivery Estimator */}
          <div className="mt-6 rounded-2xl border bg-card p-4">
            <form onSubmit={handleCheckDelivery} className="flex gap-2">
              <Input
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="Enter ZIP / Postal code for delivery ETA"
                className="h-9 text-xs"
              />
              <Button type="submit" variant="outline" size="sm">
                Check
              </Button>
            </form>
            {etaMessage && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" />
                {etaMessage}
              </p>
            )}
            <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3.5 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-brand" />
                <span>{product.deliveryDays}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>{product.warranty}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5 text-amber-500" />
                <span>30-day returns</span>
              </div>
            </div>
          </div>

          {/* Highlights */}
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Key Highlights
            </h3>
            <ul className="mt-3 space-y-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Tabbed Deep Details */}
      <div className="mt-16">
        <Tabs defaultValue="specs">
          <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({allReviews.length})</TabsTrigger>
            <TabsTrigger value="shipping">Shipping & Warranty</TabsTrigger>
          </TabsList>

          <TabsContent value="specs">
            <div className="overflow-hidden rounded-2xl border bg-card">
              <dl className="divide-y">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="grid gap-1 px-6 py-4 sm:grid-cols-3">
                    <dt className="text-sm font-medium text-muted-foreground">{key}</dt>
                    <dd className="text-sm font-semibold sm:col-span-2">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </TabsContent>

          <TabsContent value="overview">
            <div className="rounded-2xl border bg-card p-6 leading-relaxed text-muted-foreground sm:p-8">
              <h3 className="font-display text-xl font-bold text-foreground">
                Crafted for performance & longevity
              </h3>
              <p className="mt-3 text-sm sm:text-base">{product.description}</p>
            </div>
          </TabsContent>

          <TabsContent value="reviews">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {allReviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed bg-muted/20 p-10 text-center text-sm text-muted-foreground">
                    Be the first to share a verified review for {product.shortName}.
                  </div>
                ) : (
                  allReviews.map((rev) => (
                    <div key={rev.id} className="rounded-2xl border bg-card p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{rev.author}</span>
                            {rev.verified && <Badge variant="success">Verified Buyer</Badge>}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatDate(rev.date)}
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <h4 className="mt-3 font-display text-sm font-bold">{rev.title}</h4>
                      <p className="mt-1 text-sm text-muted-foreground">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5">
                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-4 rounded-2xl border bg-card p-6"
                >
                  <h3 className="font-display text-lg font-bold">Write a Review</h3>
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Rating</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-0.5"
                        >
                          <Star
                            className={cn(
                              "h-5 w-5 transition-transform hover:scale-110",
                              star <= reviewRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/40"
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Your name"
                  />
                  <Input
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Headline summary"
                  />
                  <Textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share what you liked about build quality, performance, or fit..."
                  />
                  <Button type="submit" variant="brand" className="w-full">
                    Publish Review
                  </Button>
                </form>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="shipping">
            <div className="rounded-2xl border bg-card px-6">
              <Accordion type="single" collapsible defaultValue="ship-1">
                <AccordionItem value="ship-1">
                  <AccordionTrigger>How fast is express delivery?</AccordionTrigger>
                  <AccordionContent>
                    Orders placed before 2 PM dispatch the same business day. Standard delivery
                    takes 4–6 business days, Express takes 2–3 days (free over $75), and Overnight
                    arrives the next business day.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="ship-2">
                  <AccordionTrigger>What does the 30-day return guarantee cover?</AccordionTrigger>
                  <AccordionContent>
                    Return any unused item in original packaging within 30 days for a full refund
                    or instant size/color exchange with prepaid courier pickup.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="ship-3">
                  <AccordionTrigger>Is Ecart Care warranty transferable?</AccordionTrigger>
                  <AccordionContent>
                    Yes. Every flagship electronics item includes full manufacturer warranty
                    registration synced to your Ecart order ID.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Related Products */}
      <Separator className="my-16" />
      <section>
        <div className="mb-8 flex items-end justify-between">
          <div>
            <Badge variant="outline" className="mb-2">
              Recommended
            </Badge>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Pairs Well With
            </h2>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/shop">View More</Link>
          </Button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
