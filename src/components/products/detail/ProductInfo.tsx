"use client";

import React from "react";
import Button from "../../ui/button";
import Badge from "../../ui/badge";
import { Star, MessageSquare, ShieldCheck, Heart, ShoppingBag, Plus, Minus, Truck } from "lucide-react";
import { useRouter } from "next/navigation";

interface ProductInfoProps {
  prod: any;
  selectedVariantId: string;
  setSelectedVariantId: (id: string) => void;
  quantity: number;
  setQuantity: (qty: number) => void;
  availableStock: number;
  currentPrice: number;
  displayPrice: number;
  hasDiscount: boolean;
  discount: any;
  isWishlisted: boolean;
  addToCartPending: boolean;
  wishlistPending: boolean;
  onAddToCart: () => void;
  onToggleWishlist: () => void;
}

export default function ProductInfo({
  prod,
  selectedVariantId,
  setSelectedVariantId,
  quantity,
  setQuantity,
  availableStock,
  currentPrice,
  displayPrice,
  hasDiscount,
  discount,
  isWishlisted,
  addToCartPending,
  wishlistPending,
  onAddToCart,
  onToggleWishlist
}: ProductInfoProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-6 text-left">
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

        {/* Categories Badges */}
        {prod.categories && prod.categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {prod.categories.map((c: any) => {
              const cat = c.category;
              if (!cat) return null;
              return (
                <Badge
                  key={cat.id}
                  variant="primary"
                  className="!text-[9px] !px-2.5 !py-0.5 font-bold uppercase tracking-wide cursor-pointer hover:scale-[1.02] hover:bg-accent-primary hover:text-text-primary transition-all duration-300"
                  onClick={() => router.push(`/products?category=${encodeURIComponent(cat.id)}`)}
                >
                  {cat.parent ? `${cat.parent.name} > ` : ""}{cat.name}
                </Badge>
              );
            })}
          </div>
        )}

        {/* Ratings */}
        <div className="flex items-center gap-4 text-sm text-text-secondary">
          <div className="flex items-center gap-1 text-accent-warning font-semibold">
            <Star size={16} className="fill-accent-warning" /> {prod.rating > 0 ? prod.rating.toFixed(1) : "No rating"}
          </div>
          <span className="text-text-muted">|</span>
          <span
            onClick={() => {
              const el = document.getElementById("reviews-section");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="flex items-center gap-1 hover:text-accent-primary transition-all cursor-pointer select-none"
          >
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
          onClick={onAddToCart}
          isLoading={addToCartPending}
          variant="primary"
          size="lg"
          leftIcon={<ShoppingBag size={18} />}
          className="flex-1 rounded-full shadow-lg"
        >
          Add to Cart
        </Button>
        <Button
          onClick={onToggleWishlist}
          isLoading={wishlistPending}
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
  );
}
