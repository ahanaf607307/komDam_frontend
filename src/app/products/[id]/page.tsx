"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import Button from "../../../components/ui/button";
import Skeleton from "../../../components/ui/skeleton";
import { api } from "../../../utils/axios";
import { toast } from "react-hot-toast";
import { useAuth } from "../../../context/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { ChevronRight, ArrowLeft, AlertCircle } from "lucide-react";

import ProductGallery from "../../../components/products/detail/ProductGallery";
import ProductInfo from "../../../components/products/detail/ProductInfo";
import ProductSpecs from "../../../components/products/detail/ProductSpecs";
import ProductReviews from "../../../components/products/detail/ProductReviews";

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
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16 py-12 flex-1 grid grid-cols-1 md:grid-cols-2 gap-12">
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

  // Extract category hierarchy for breadcrumbs
  const categoryLink = (() => {
    if (!prod?.categories || prod.categories.length === 0) return null;
    const subcatRelation = prod.categories.find((c: any) => c.category?.parentId);
    const mainRelation = subcatRelation || prod.categories[0];
    const cat = mainRelation?.category;
    if (!cat) return null;
    return {
      parent: cat.parent ? { id: cat.parent.id, name: cat.parent.name } : null,
      current: { id: cat.id, name: cat.name }
    };
  })();

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />

      <main className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16 py-8 flex-1 flex flex-col text-left">
        {/* Navigation Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-text-muted mb-8 border-b border-border-color/60 pb-4">
          <button onClick={() => router.push("/products")} className="flex items-center gap-1 hover:text-accent-primary transition-all">
            <ArrowLeft size={12} /> Catalog
          </button>
          
          {categoryLink?.parent && (
            <>
              <ChevronRight size={12} />
              <button 
                onClick={() => router.push(`/products?category=${encodeURIComponent(categoryLink.parent!.id)}`)}
                className="hover:text-accent-primary transition-all"
              >
                {categoryLink.parent.name}
              </button>
            </>
          )}

          {categoryLink?.current && (
            <>
              <ChevronRight size={12} />
              <button 
                onClick={() => router.push(`/products?category=${encodeURIComponent(categoryLink.current.id)}`)}
                className="hover:text-accent-primary transition-all"
              >
                {categoryLink.current.name}
              </button>
            </>
          )}

          <ChevronRight size={12} />
          <span className="text-text-secondary max-w-[200px] truncate">{prod.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Column 1: Image Gallery View */}
          <ProductGallery
            images={images}
            activeImageIndex={activeImageIndex}
            setActiveImageIndex={setActiveImageIndex}
            productName={prod.name}
          />

          {/* Column 2: Information and Checkout Panel */}
          <ProductInfo
            prod={prod}
            selectedVariantId={selectedVariantId}
            setSelectedVariantId={setSelectedVariantId}
            quantity={quantity}
            setQuantity={setQuantity}
            availableStock={availableStock}
            currentPrice={currentPrice}
            displayPrice={displayPrice}
            hasDiscount={hasDiscount}
            discount={discount}
            isWishlisted={isWishlisted}
            addToCartPending={addToCartMutation.isPending}
            wishlistPending={toggleWishlistMutation.isPending}
            onAddToCart={() => addToCartMutation.mutate()}
            onToggleWishlist={() => toggleWishlistMutation.mutate()}
          />
        </div>

        {/* 3. Specifications Table & Review Section */}
        <section className="mt-16 pt-8 border-t border-border-color">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <ProductSpecs prod={prod} />
            <ProductReviews
              prod={prod}
              ratingInput={ratingInput}
              setRatingInput={setRatingInput}
              commentInput={commentInput}
              setCommentInput={setCommentInput}
              reviewSubmitError={reviewSubmitError}
              reviewSubmitSuccess={reviewSubmitSuccess}
              handleReviewSubmit={handleReviewSubmit}
              submitReviewPending={submitReviewMutation.isPending}
            />
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
