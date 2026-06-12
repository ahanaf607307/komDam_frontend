"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import Button from "../../../components/ui/button";
import Card from "../../../components/ui/card";
import Badge from "../../../components/ui/badge";
import Skeleton from "../../../components/ui/skeleton";
import { api, BACKEND_URL } from "../../../utils/axios";
import { toast } from "react-hot-toast";
import { useAuth } from "../../../context/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { 
  Star, ShoppingBag, Heart, ShieldCheck, ChevronRight, 
  Truck, ArrowLeft, Plus, Minus, MessageSquare, AlertCircle
} from "lucide-react";

// Product details main contents

export default function ProductDetails() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  
  // States for reviews submission
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [reviewSubmitError, setReviewSubmitError] = useState("");
  const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState("");

  // 1. Fetch product details from backend
  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product-details", id],
    queryFn: async () => {
      const res = await api.get(`/users/products/${id}`);
      return res.data.data;
    },
    retry: false
  });

  // 2. Fetch Wishlist Items to check if this product is saved
  const { data: wishlistItems } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/users/wishlist");
      return res.data.data;
    },
    enabled: isAuthenticated && user?.role === "CUSTOMER",
  });

  // Extract variables
  const isMock = false;
  const prod = product;
  const isWishlisted = wishlistItems?.some((item: any) => item.product?.id === prod?.id);

  // Initialize selected variant
  useEffect(() => {
    if (prod && prod.variants && prod.variants.length > 0) {
      // Find first variant that has stock, or fallback to first variant
      const firstAvailable = prod.variants.find((v: any) => (v.inventory?.availableStock || 0) > 0);
      setSelectedVariantId(firstAvailable ? firstAvailable.id : prod.variants[0].id);
    }
  }, [prod]);

  // Sync selected quantity to available stock limits
  const activeVariant = prod?.variants?.find((v: any) => v.id === selectedVariantId);
  const availableStock = activeVariant?.inventory?.availableStock ?? 0;

  useEffect(() => {
    setQuantity(1);
  }, [selectedVariantId]);

  // Mutations: Add to Cart
  const addToCartMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/users/cart/add", {
        productId: prod.id,
        variantId: selectedVariantId,
        quantity: quantity
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Product successfully added to your shopping cart!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to add product to cart. Please ensure you are logged in as a CUSTOMER.");
    }
  });

  // Mutations: Toggle Wishlist (Add/Remove)
  const toggleWishlistMutation = useMutation({
    mutationFn: async () => {
      if (isWishlisted) {
        const res = await api.delete(`/users/wishlist/${prod.id}`);
        return { action: "removed", data: res.data };
      } else {
        const res = await api.post("/users/wishlist/add", {
          productId: prod.id
        });
        return { action: "added", data: res.data };
      }
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      if (result.action === "added") {
        toast.success("Product added to your wishlist!");
      } else {
        toast.success("Product removed from your wishlist.");
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update wishlist.");
    }
  });

  // Mutations: Submit a Review
  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/users/reviews", {
        productId: prod.id,
        rating: ratingInput,
        comment: commentInput
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-details", id] });
      setReviewSubmitSuccess("Thank you! Your verified purchase review has been submitted.");
      setCommentInput("");
      setReviewSubmitError("");
    },
    onError: (err: any) => {
      setReviewSubmitError(err.response?.data?.message || "You must have a 'DELIVERED' order of this item to write reviews.");
      setReviewSubmitSuccess("");
    }
  });

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please log in to submit a review.");
      return;
    }
    submitReviewMutation.mutate();
  };

  // Rendering Loader skeletons
  if (isLoading && !isMock) {
    return (
      <div className="min-h-screen flex flex-col bg-bg-primary">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1 grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="h-96 w-full rounded-xl" />
          <div className="space-y-6">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!prod) {
    return (
      <div className="min-h-screen flex flex-col bg-bg-primary">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <AlertCircle size={48} className="text-accent-danger mb-4" />
          <h2 className="text-xl font-bold font-title">Product Not Found</h2>
          <Button onClick={() => router.push("/products")} variant="secondary" className="mt-4">
            Back to Catalog
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  // Visual pricing and SKU indicators
  const displayPrice = activeVariant ? activeVariant.price : prod.basePrice;
  const discount = prod.discount || null;
  const hasDiscount = !!discount;
  const currentPrice = hasDiscount ? (displayPrice * (100 - discount.percentage) / 100) : displayPrice;

  // Extract image galleries
  const images = prod.images && prod.images.length > 0 ? prod.images : [{ url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop" }];
  const currentImage = images[activeImageIndex]?.url;

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1 flex flex-col text-left">
        {/* Navigation Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-text-muted mb-8 border-b border-border-color/60 pb-4">
          <button onClick={() => router.push("/products")} className="flex items-center gap-1 hover:text-accent-primary transition-all">
            <ArrowLeft size={12} /> Catalog
          </button>
          <ChevronRight size={12} />
          <span className="text-text-secondary max-w-[200px] truncate">{prod.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Column 1: Image Gallery View */}
          <div className="flex flex-col gap-4">
            <div className="h-96 w-full glass rounded-xl border border-border-color overflow-hidden flex items-center justify-center p-4">
              <img
                src={currentImage.startsWith("http") ? currentImage : `${BACKEND_URL}${currentImage}`}
                alt={prod.name}
                className="max-h-full max-w-full object-contain rounded"
              />
            </div>
            
            {/* Gallery thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-20 h-20 glass border rounded-lg p-1.5 flex items-center justify-center overflow-hidden transition-all ${
                      activeImageIndex === idx ? "border-accent-primary ring-1 ring-accent-primary/20" : "border-border-color hover:border-text-secondary"
                    }`}
                  >
                    <img
                      src={img.url.startsWith("http") ? img.url : `${BACKEND_URL}${img.url}`}
                      alt="thumbnail"
                      className="max-h-full max-w-full object-contain rounded"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Information and Checkout Panel */}
          <div className="flex flex-col gap-6">
            <div>
              {/* Brand and trust tag */}
              <div className="flex items-center justify-between text-[11px] text-text-muted font-bold uppercase tracking-wider mb-2">
                <span>{prod.brand || "Verified Brand"}</span>
                <span className="flex items-center gap-1 text-accent-success font-semibold normal-case">
                  <ShieldCheck size={14} /> Quality Verified
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-title text-text-primary mb-3">
                {prod.name}
              </h1>

              {/* Ratings */}
              <div className="flex items-center gap-4 text-sm text-text-secondary">
                <div className="flex items-center gap-1 text-accent-warning font-semibold">
                  <Star size={16} className="fill-accent-warning" /> {prod.rating > 0 ? prod.rating.toFixed(1) : "No rating"}
                </div>
                <span className="text-text-muted">|</span>
                <span className="flex items-center gap-1 hover:text-accent-primary transition-all cursor-pointer">
                  <MessageSquare size={14} /> {prod.reviews?.length || 0} Customer Reviews
                </span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-4 bg-bg-secondary/40 border border-border-color rounded-xl">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest font-body">Exclusive komDam price</span>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-3xl font-extrabold text-accent-primary font-title">
                  ${currentPrice.toFixed(2)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-text-muted line-through font-medium">
                    ${displayPrice.toFixed(2)}
                  </span>
                )}
                {hasDiscount && (
                  <Badge variant="danger" className="ml-2">
                    Save {discount.percentage}%
                  </Badge>
                )}
              </div>
              <p className="text-[10px] text-text-muted mt-2 leading-relaxed">
                Includes shipping estimates. Duties & taxes calculated at checkout.
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Product Overview</h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {prod.description}
              </p>
            </div>

            {/* Variant Selector */}
            {prod.variants && prod.variants.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Select Variant:
                </h3>
                <div className="flex flex-wrap gap-3">
                  {prod.variants.map((variant: any) => {
                    const hasStock = (variant.inventory?.availableStock || 0) > 0;
                    return (
                      <button
                        key={variant.id}
                        disabled={!hasStock && variant.inventory} // disable only if inventory explicitly says 0
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`px-4 py-2.5 rounded-lg text-xs font-medium border transition-all flex flex-col items-start gap-0.5 relative ${
                          selectedVariantId === variant.id
                            ? "bg-accent-primary/10 border-accent-primary text-accent-primary font-semibold ring-1 ring-accent-primary/20"
                            : "bg-bg-input border-border-color text-text-secondary hover:text-text-primary hover:border-text-muted"
                        } ${!hasStock && variant.inventory ? "opacity-40" : ""}`}
                      >
                        <span>{variant.name}</span>
                        <span className="text-[10px] text-text-muted">${variant.price.toFixed(2)}</span>
                        {!hasStock && variant.inventory && (
                          <span className="absolute -top-2 -right-1 bg-accent-danger text-white text-[8px] px-1 rounded font-bold uppercase scale-85">
                            Out
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector and Inventory Status */}
            <div className="flex items-center gap-6 border-t border-b border-border-color py-4">
              <div className="space-y-1">
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Quantity</span>
                <div className="flex items-center border border-border-color rounded-md overflow-hidden bg-bg-input">
                  <button
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(quantity - 1)}
                    className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40 disabled:opacity-40"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-4 text-xs font-bold text-text-primary select-none font-title">{quantity}</span>
                  <button
                    disabled={quantity >= availableStock && availableStock > 0}
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40 disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Inventory Status</span>
                {availableStock > 0 ? (
                  <span className="text-xs font-bold text-accent-success flex items-center gap-1.5 mt-2">
                    <span className="h-2 w-2 rounded-full bg-accent-success animate-pulse" />
                    In Stock ({availableStock} items left)
                  </span>
                ) : (
                  <span className="text-xs font-bold text-accent-danger flex items-center gap-1.5 mt-2">
                    <span className="h-2 w-2 rounded-full bg-accent-danger" />
                    Sold Out / Backorder
                  </span>
                )}
              </div>
            </div>

            {/* CTA action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                disabled={availableStock <= 0}
                onClick={() => addToCartMutation.mutate()}
                isLoading={addToCartMutation.isPending}
                variant="primary"
                size="lg"
                leftIcon={<ShoppingBag size={18} />}
                className="flex-1 rounded-full shadow-lg"
              >
                Add to Cart
              </Button>
              <Button
                onClick={() => toggleWishlistMutation.mutate()}
                isLoading={toggleWishlistMutation.isPending}
                variant="secondary"
                size="lg"
                leftIcon={
                  <Heart 
                    size={18} 
                    className={`text-accent-danger transition-all duration-300 ${isWishlisted ? "fill-accent-danger" : "fill-transparent hover:fill-accent-danger"}`} 
                  />
                }
                className={`rounded-full transition-all duration-300 ${isWishlisted ? "!border-accent-danger/30 !bg-accent-danger/5" : ""}`}
              >
                {isWishlisted ? "Saved" : "Save"}
              </Button>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-2 gap-4 text-xs text-text-secondary border border-border-color p-4 rounded-xl bg-bg-secondary/20">
              <div className="flex items-center gap-2">
                <Truck size={16} className="text-accent-primary" />
                <span>Next-Day Dispatch Available</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-accent-success" />
                <span>Safe encrypted transactions</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Specifications Table & Review Section */}
        <section className="mt-16 pt-8 border-t border-border-color">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Left Column: Specifications list */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-xl font-bold font-title tracking-tight text-text-primary">
                Technical <span className="gradient-text">Details</span>
              </h2>
              <div className="border border-border-color rounded-xl overflow-hidden glass text-xs font-medium">
                <div className="grid grid-cols-3 p-3 border-b border-border-color">
                  <span className="text-text-muted col-span-1">SKU Code</span>
                  <span className="text-text-primary col-span-2 tracking-mono">{prod.sku || "N/A"}</span>
                </div>
                <div className="grid grid-cols-3 p-3 border-b border-border-color">
                  <span className="text-text-muted col-span-1">Weight</span>
                  <span className="text-text-primary col-span-2">{prod.weight ? `${prod.weight} kg` : "N/A"}</span>
                </div>
                <div className="grid grid-cols-3 p-3 border-b border-border-color">
                  <span className="text-text-muted col-span-1">Dimensions</span>
                  <span className="text-text-primary col-span-2">{prod.dimensions || "N/A"}</span>
                </div>
                <div className="grid grid-cols-3 p-3">
                  <span className="text-text-muted col-span-1">Category</span>
                  <span className="text-text-primary col-span-2 uppercase">{prod.categories?.[0]?.category?.name || prod.category || "General"}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Customer Reviews list and Submit Form */}
            <div className="lg:col-span-2 space-y-8 text-left">
              <h2 className="text-xl font-bold font-title tracking-tight text-text-primary flex items-center gap-2">
                <MessageSquare size={20} className="text-accent-secondary" />
                Customer <span className="gradient-text">Reviews</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                
                {/* Submit Review Card Form (Verified purchase only) */}
                <div className="md:col-span-1 p-6 glass border border-border-color rounded-xl">
                  <h3 className="text-sm font-bold text-text-primary mb-4 font-title uppercase tracking-wide">Write Review</h3>
                  
                  <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-medium">
                    <div className="space-y-1">
                      <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Rating Stars</span>
                      <div className="flex items-center gap-1.5 text-accent-warning">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setRatingInput(star)}
                            className="p-0.5 hover:scale-110 transition-all"
                          >
                            <Star size={18} className={star <= ratingInput ? "fill-accent-warning text-accent-warning" : "text-text-muted"} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Your Comment</span>
                      <textarea
                        required
                        placeholder="Share your thoughts about this item..."
                        rows={3}
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        className="w-full bg-bg-input border border-border-color rounded-md px-3 py-2 text-xs text-text-primary focus:border-accent-primary"
                      />
                    </div>

                    {reviewSubmitError && (
                      <p className="text-[10px] font-bold text-accent-danger bg-accent-danger/5 border border-accent-danger/15 px-2 py-1.5 rounded">
                        {reviewSubmitError}
                      </p>
                    )}

                    {reviewSubmitSuccess && (
                      <p className="text-[10px] font-bold text-accent-success bg-accent-success/5 border border-accent-success/15 px-2 py-1.5 rounded animate-pulse">
                        {reviewSubmitSuccess}
                      </p>
                    )}

                    <Button
                      type="submit"
                      disabled={submitReviewMutation.isPending}
                      isLoading={submitReviewMutation.isPending}
                      variant="purple"
                      size="sm"
                      className="w-full font-bold"
                    >
                      Submit Review
                    </Button>
                  </form>
                </div>

                {/* Reviews List */}
                <div className="md:col-span-2 space-y-4">
                  {prod.reviews && prod.reviews.length > 0 ? (
                    prod.reviews.map((rev: any) => (
                      <div key={rev.id} className="p-4 bg-bg-secondary/35 border border-border-color rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {rev.user?.avatarUrl ? (
                              <img
                                src={rev.user.avatarUrl.startsWith("http") ? rev.user.avatarUrl : `${BACKEND_URL}${rev.user.avatarUrl}`}
                                alt={rev.user.name}
                                className="w-6 h-6 rounded-full object-cover border border-border-color"
                              />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-accent-secondary/20 text-accent-secondary flex items-center justify-center font-bold text-[10px]">
                                {rev.user?.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span className="text-xs font-semibold text-text-primary">{rev.user?.name}</span>
                          </div>
                          
                          <div className="flex items-center gap-0.5 text-accent-warning">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={10}
                                className={star <= rev.rating ? "fill-accent-warning text-accent-warning" : "text-text-muted"}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-text-secondary leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center p-6 border border-dashed border-border-color rounded-xl text-text-muted text-xs">
                      No customer reviews submitted yet for this product.
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
