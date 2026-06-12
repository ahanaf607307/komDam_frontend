"use client";
import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, BACKEND_URL } from "../../../utils/axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import Card from "../../../components/ui/card";
import Button from "../../../components/ui/button";
import Badge from "../../../components/ui/badge";
import Skeleton from "../../../components/ui/skeleton";
import { Heart, ShoppingBag, Trash2, ArrowRight, Star, Eye } from "lucide-react";

export default function CustomerWishlist() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // 1. Fetch Wishlist Items
  const { data: wishlistItems, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/users/wishlist");
      return res.data.data;
    }
  });

  // 2. Mutation: Remove item from wishlist
  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await api.delete(`/users/wishlist/${productId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Product removed from your wishlist.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove item.");
    }
  });

  // 3. Mutation: Add to Cart
  const addToCartMutation = useMutation({
    mutationFn: async ({ productId, variantId }: { productId: string; variantId: string }) => {
      const res = await api.post("/users/cart/add", {
        productId,
        variantId,
        quantity: 1
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Successfully added to shopping cart!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to add to cart.");
    }
  });

  const handleAddToCart = (product: any) => {
    if (!product.variants || product.variants.length === 0) {
      toast.error("This product cannot be added to cart because it has no variants.");
      return;
    }
    // Find first variant that has stock, or fallback to first variant
    const firstAvailable = product.variants.find((v: any) => (v.inventory?.availableStock || 0) > 0) || product.variants[0];
    addToCartMutation.mutate({ productId: product.id, variantId: firstAvailable.id });
  };

  const handleRemove = (productId: string) => {
    removeFromWishlistMutation.mutate(productId);
  };

  return (
    <div className="space-y-6 text-left animate-slide-up">
      <div className="flex items-center gap-2.5 border-b border-border-color pb-4 mb-4">
        <Heart size={22} className="text-accent-danger fill-accent-danger" />
        <h1 className="text-xl font-bold font-title">My Wishlist Registry</h1>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : !wishlistItems || wishlistItems.length === 0 ? (
        <div className="glass border border-border-color p-12 rounded-xl text-center flex flex-col items-center justify-center my-6">
          <Heart size={36} className="text-text-muted mb-4" />
          <h3 className="text-base font-bold font-title mb-1">Your Wishlist is Empty</h3>
          <p className="text-xs text-text-secondary mb-6 max-w-xs leading-relaxed">
            You haven't saved any items to your wishlist yet. Browse our store to bookmark your favorites!
          </p>
          <Button onClick={() => router.push("/products")} variant="primary" size="sm" className="rounded-full">
            Browse Storefront
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {wishlistItems.map((item: any) => {
            const prod = item.product;
            if (!prod) return null;

            const rating = prod.rating || 0.0;
            const hasVariants = prod.variants && prod.variants.length > 0;
            
            // Extract variant inventory stock
            const totalStock = hasVariants
              ? prod.variants.reduce((sum: number, v: any) => sum + (v.inventory?.availableStock || 0), 0)
              : 0;

            const isOutOfStock = totalStock <= 0;

            // Extract image url
            const itemImage = prod.images?.[0]?.url;
            const imageSource = itemImage
              ? (itemImage.startsWith("http") ? itemImage : `${BACKEND_URL}${itemImage}`)
              : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&auto=format&fit=crop";

            return (
              <Card key={item.id} hoverGlow={false} padding="sm" className="flex flex-col justify-between border-border-color bg-bg-secondary/35 text-left h-full">
                <div className="flex gap-4">
                  {/* Thumbnail */}
                  <div className="w-20 h-20 bg-bg-tertiary rounded-lg border border-border-color overflow-hidden flex items-center justify-center p-1 shrink-0">
                    <img src={imageSource} alt={prod.name} className="max-h-full max-w-full object-contain rounded" />
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-start gap-2">
                      <Badge variant="neutral" className="text-[8px] tracking-mono">
                        SKU: {prod.sku}
                      </Badge>
                      <div className="flex items-center gap-0.5 text-accent-warning text-[10px] font-bold">
                        <Star size={10} className="fill-accent-warning" /> {rating > 0 ? rating.toFixed(1) : "New"}
                      </div>
                    </div>

                    <h3 className="font-bold text-text-primary text-xs mt-1.5 truncate font-title leading-tight">
                      {prod.name}
                    </h3>
                    <p className="text-[10px] text-text-muted mt-0.5 font-semibold">
                      {prod.brand || "Brand"}
                    </p>

                    <div className="text-sm font-extrabold text-accent-primary mt-2 font-title">
                      ${prod.basePrice.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border-color/60 pt-3 mt-4">
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => router.push(`/products/${prod.id}`)}
                      variant="ghost"
                      size="sm"
                      className="!p-1.5 rounded-full hover:text-accent-secondary"
                      title="Inspect Product Details"
                    >
                      <Eye size={14} />
                    </Button>
                    <Button
                      onClick={() => handleRemove(prod.id)}
                      variant="ghost"
                      size="sm"
                      className="!p-1.5 rounded-full text-text-muted hover:text-accent-danger"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>

                  <Button
                    disabled={isOutOfStock || addToCartMutation.isPending}
                    onClick={() => handleAddToCart(prod)}
                    variant="primary"
                    size="sm"
                    leftIcon={<ShoppingBag size={12} />}
                    className="rounded-full !text-[10px] !py-1.5 !px-3 shadow-md"
                  >
                    {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
