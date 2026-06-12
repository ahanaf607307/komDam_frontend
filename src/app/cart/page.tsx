"use client";

import React, { useState } from "react";
import Navbar from "../../components/layout/navbar";
import Footer from "../../components/layout/footer";
import Button from "../../components/ui/button";
import Card from "../../components/ui/card";
import Badge from "../../components/ui/badge";
import Skeleton from "../../components/ui/skeleton";
import { api, BACKEND_URL } from "../../utils/axios";
import { useAuth } from "../../context/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { ShoppingBag, Trash2, ArrowRight, Minus, Plus, ShoppingCart, RefreshCw } from "lucide-react";

export default function Cart() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  // 1. Fetch Cart details dynamically
  const { data: cartData, isLoading, refetch } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const res = await api.get("/users/cart");
      return res.data.data;
    },
    enabled: isAuthenticated,
  });

  // 2. Mutations: Update Cart Item Quantity
  const updateQuantityMutation = useMutation({
    mutationFn: async ({ id, qty }: { id: string; qty: number }) => {
      const res = await api.patch(`/users/cart/item/${id}`, { quantity: qty });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update item quantity.");
    }
  });

  // 3. Mutations: Remove Cart Item
  const removeItemMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/users/cart/item/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove item.");
    }
  });

  // 4. Mutations: Clear Whole Cart
  const clearCartMutation = useMutation({
    mutationFn: async () => {
      const res = await api.delete("/users/cart/clear");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to clear cart.");
    }
  });

  const handleQuantityChange = (itemId: string, currentQty: number, offset: number) => {
    const targetQty = currentQty + offset;
    updateQuantityMutation.mutate({ id: itemId, qty: targetQty });
  };

  const handleRemoveItem = (itemId: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to remove this item from your cart?
        </p>
        <div className="flex justify-end gap-2 mt-1">
          <Button
            size="sm"
            variant="ghost"
            className="!py-1 !px-2.5 !text-[10px] rounded-full"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="danger"
            className="!py-1 !px-2.5 !text-[10px] rounded-full font-bold"
            onClick={() => {
              toast.dismiss(t.id);
              removeItemMutation.mutate(itemId);
            }}
          >
            Remove
          </Button>
        </div>
      </div>
    ), {
      duration: 8000,
      position: "top-center",
      style: {
        background: "#14161b",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        padding: "12px",
        color: "#f8fafc",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
        maxWidth: "350px"
      }
    });
  };

  const handleClearCart = () => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to empty your entire shopping cart?
        </p>
        <div className="flex justify-end gap-2 mt-1">
          <Button
            size="sm"
            variant="ghost"
            className="!py-1 !px-2.5 !text-[10px] rounded-full"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="danger"
            className="!py-1 !px-2.5 !text-[10px] rounded-full font-bold"
            onClick={() => {
              toast.dismiss(t.id);
              clearCartMutation.mutate();
            }}
          >
            Empty Cart
          </Button>
        </div>
      </div>
    ), {
      duration: 8000,
      position: "top-center",
      style: {
        background: "#14161b",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        padding: "12px",
        color: "#f8fafc",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
        maxWidth: "350px"
      }
    });
  };

  // Check auth and cart status
  const hasItems = cartData && cartData.items && cartData.items.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />

      <main className="w-full max-w-[1920px] mx-auto px-4 py-12 sm:px-10 lg:px-16 flex-1 flex flex-col text-left">
        <div className="flex items-center justify-between border-b border-border-color pb-6 mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight font-title flex items-center gap-2">
            <ShoppingCart size={28} className="text-accent-primary" />
            Shopping <span className="gradient-text">Cart</span>
          </h1>

          {hasItems && (
            <button
              onClick={handleClearCart}
              disabled={clearCartMutation.isPending}
              className="text-xs text-text-muted hover:text-accent-danger font-bold uppercase tracking-wider transition-all disabled:opacity-40"
            >
              Clear Cart
            </button>
          )}
        </div>

        {/* Guest View or Loading Skeletons */}
        {authLoading || isLoading ? (
          /* Loading State */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        ) : !isAuthenticated ? (
          /* Unauthenticated State */
          <div className="glass border border-border-color rounded-xl p-16 text-center flex flex-col items-center justify-center my-6 max-w-2xl mx-auto w-full">
            <div className="w-16 h-16 rounded-full bg-bg-tertiary flex items-center justify-center text-text-muted mb-4 border border-border-color">
              <ShoppingBag size={28} />
            </div>
            <h3 className="text-xl font-bold text-text-primary mb-2 font-title">Your Cart is Locked</h3>
            <p className="text-xs text-text-secondary mb-8 max-w-sm leading-relaxed">
              Please sign in to unlock your dynamic shopping cart, synchronize coupon configurations, and checkout seamlessly.
            </p>
            <Button onClick={() => router.push("/auth/login?redirect=/cart")} variant="primary" size="md" className="rounded-full shadow-lg">
              Sign In to Storefront
            </Button>
          </div>
        ) : !hasItems ? (
          /* Empty State */
          <div className="glass border border-border-color rounded-xl p-16 text-center flex flex-col items-center justify-center my-6 max-w-2xl mx-auto w-full">
            <div className="w-16 h-16 rounded-full bg-bg-tertiary/60 flex items-center justify-center text-accent-secondary mb-4 border border-border-color">
              <ShoppingBag size={28} />
            </div>
            <h3 className="text-xl font-bold text-text-primary mb-2 font-title">Your Shopping Cart is Empty</h3>
            <p className="text-xs text-text-secondary mb-8 max-w-sm leading-relaxed">
              Looks like you haven't added any products to your cart yet. Explore our hot deal catalogs and find something fresh!
            </p>
            <Button onClick={() => router.push("/products")} variant="primary" size="md" className="rounded-full shadow-lg">
              Start Shopping
            </Button>
          </div>
        ) : (
          /* Active Cart list and totals */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full">
            {/* List column */}
            <div className="lg:col-span-2 space-y-4">
              {cartData.items.map((item: any) => {
                const itemImage = item.product?.images?.[0]?.url;
                const imageSource = itemImage
                  ? (itemImage.startsWith("http") ? itemImage : `${BACKEND_URL}${itemImage}`)
                  : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&auto=format&fit=crop";
                const totalItemPrice = item.snapshotPrice * item.quantity;
                const isMutating = updateQuantityMutation.isPending || removeItemMutation.isPending;

                return (
                  <Card key={item.id} hoverGlow={false} padding="sm" className="relative flex flex-col sm:flex-row gap-4 items-center justify-between text-left group">
                    <div className="flex items-center gap-4 w-full sm:w-auto min-w-0">
                      {/* Product Thumbnail */}
                      <div className="w-20 h-20 bg-bg-tertiary rounded-lg border border-border-color overflow-hidden flex items-center justify-center p-1 shrink-0">
                        <img src={imageSource} alt={item.product?.name} className="max-h-full max-w-full object-contain rounded" />
                      </div>

                      {/* Product description info */}
                      <div className="min-w-0 flex-1">
                        <Badge variant="neutral" className="mb-1 text-[8px] tracking-mono">
                          SKU: {item.variant?.sku}
                        </Badge>
                        <h3 className="font-semibold text-text-primary text-sm truncate font-title tracking-tight">
                          {item.product?.name}
                        </h3>
                        <p className="text-[11px] text-text-secondary truncate mt-0.5 font-medium">
                          Variant: <span className="text-accent-secondary">{item.variant?.name}</span>
                        </p>
                        <div className="text-xs font-semibold text-text-muted mt-1">
                          Unit Price: <span className="text-accent-primary">${item.snapshotPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity modifier and delete actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-border-color/60 pt-3 sm:pt-0 shrink-0">
                      <div className="flex flex-col gap-1 items-start sm:items-end">
                        <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider">Item Total</span>
                        <span className="text-sm font-extrabold text-accent-primary font-title">
                          ${totalItemPrice.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center border border-border-color rounded-md overflow-hidden bg-bg-input">
                        <button
                          disabled={item.quantity <= 1 || isMutating}
                          onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                          className="p-2 text-text-secondary hover:text-text-primary disabled:opacity-40"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-3 text-xs font-bold text-text-primary select-none font-title">{item.quantity}</span>
                        <button
                          disabled={isMutating}
                          onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                          className="p-2 text-text-secondary hover:text-text-primary disabled:opacity-40"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={isMutating}
                        className="p-2 text-text-muted hover:text-accent-danger rounded-md hover:bg-accent-danger/5 transition-all disabled:opacity-45"
                        title="Remove Item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Totals / Summary column */}
            <div className="lg:col-span-1 p-6 glass border border-border-color rounded-xl space-y-6">
              <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase border-b border-border-color pb-3">
                Order Summary
              </h3>

              <div className="space-y-3 text-xs font-medium text-text-secondary">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-text-primary font-semibold font-title">${cartData.subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span>Shipping Cost</span>
                  {cartData.shippingCost === 0 ? (
                    <Badge variant="success">Free Delivery</Badge>
                  ) : (
                    <span className="text-text-primary font-semibold font-title">${cartData.shippingCost.toFixed(2)}</span>
                  )}
                </div>

                {cartData.shippingCost > 0 && (
                  <p className="text-[9px] text-text-muted leading-relaxed">
                    💡 Add <span className="text-accent-primary font-bold">${(150 - cartData.subtotal).toFixed(2)}</span> more to qualify for <span className="text-accent-success font-bold">FREE SHIPPING</span> (orders over $150).
                  </p>
                )}

                <div className="flex justify-between">
                  <span>Sales Tax (5%)</span>
                  <span className="text-text-primary font-semibold font-title">${cartData.tax.toFixed(2)}</span>
                </div>
                
                <div className="border-t border-border-color/60 pt-4 flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-text-primary">Estimated Total</span>
                  <span className="text-2xl font-extrabold text-accent-primary font-title">
                    ${cartData.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={() => router.push("/checkout")}
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight size={16} />}
                  className="w-full rounded-full shadow-lg font-bold"
                >
                  Proceed to Checkout
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
