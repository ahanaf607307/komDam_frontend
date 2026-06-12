"use client";

import React from "react";
import Card from "../ui/card";
import Badge from "../ui/badge";
import Button from "../ui/button";
import Skeleton from "../ui/skeleton";
import { useRouter } from "next/navigation";
import { BACKEND_URL } from "../../utils/axios";
import { Search, Star, ShoppingBag } from "lucide-react";

interface ProductsGridProps {
  isLoading: boolean;
  displayProducts: any[];
  handleClearFilters: () => void;
}

export default function ProductsGrid({
  isLoading,
  displayProducts,
  handleClearFilters
}: ProductsGridProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} hoverGlow={false} padding="none" className="overflow-hidden">
            <Skeleton className="h-44 w-full" />
            <div className="p-4 space-y-3">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-5 w-1/2" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (displayProducts.length === 0) {
    return (
      <div className="glass border border-border-color rounded-xl p-12 text-center flex flex-col items-center justify-center my-6">
        <div className="w-16 h-16 rounded-full bg-bg-tertiary flex items-center justify-center text-text-muted mb-4 border border-border-color">
          <Search size={28} />
        </div>
        <h3 className="text-lg font-bold text-text-primary mb-2 font-title">No Products Found</h3>
        <p className="text-xs text-text-secondary mb-6 max-w-sm leading-relaxed">
          We couldn't find any products matching your search criteria. Try modifying your filters or search keywords.
        </p>
        <Button onClick={handleClearFilters} variant="primary" size="sm" className="rounded-full">
          Reset All Filters
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayProducts.map((prod: any) => {
        const discount = prod.discount || null;
        const hasDiscount = !!discount;
        const currentPrice = hasDiscount ? discount.price : prod.basePrice;
        const rating = prod.rating || 0.0;
        
        // Extract clean image URL
        const imageSource = prod.images && prod.images.length > 0
          ? (prod.images[0].url.startsWith("http") ? prod.images[0].url : `${BACKEND_URL}${prod.images[0].url}`)
          : (prod.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop");

        return (
          <Card
            key={prod.id}
            onClick={() => router.push(`/products/${prod.id}`)}
            className="overflow-hidden cursor-pointer flex flex-col text-left h-full group"
          >
            {/* Image slot */}
            <div className="h-44 relative overflow-hidden bg-bg-tertiary border-b border-border-color shrink-0">
              <img
                src={imageSource}
                alt={prod.name}
                className="w-full h-full object-cover group-hover:scale-103 transition-all duration-355"
              />
              {hasDiscount && (
                <div className="absolute top-3 left-3">
                  <Badge variant="danger">-{discount.percentage}% OFF</Badge>
                </div>
              )}
              {prod.id.startsWith("mock") && (
                <div className="absolute top-3 right-3">
                  <Badge variant="primary" className="backdrop-blur-sm bg-bg-primary/60">Demo</Badge>
                </div>
              )}
            </div>

            {/* Content slot */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                {/* Rating & Brand */}
                <div className="flex items-center justify-between text-[10px] text-text-muted font-semibold uppercase tracking-wider mb-2">
                  <span>{prod.brand || "Brand"}</span>
                  <div className="flex items-center gap-0.5 text-accent-warning">
                    <Star size={10} className="fill-accent-warning" /> {rating > 0 ? rating.toFixed(1) : "New"}
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-semibold text-text-primary text-sm tracking-tight mb-2 group-hover:text-accent-primary transition-all font-title line-clamp-1">
                  {prod.name}
                </h3>

                {/* Description */}
                <p className="text-[11px] text-text-secondary leading-relaxed line-clamp-2 mb-4">
                  {prod.description}
                </p>
              </div>

              {/* Pricing block */}
              <div className="flex items-center justify-between border-t border-border-color/60 pt-3 mt-auto shrink-0">
                <div>
                  <span className="text-[9px] text-text-muted font-semibold uppercase tracking-widest block font-body">komDam price</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-extrabold text-accent-primary font-title">
                      ${currentPrice.toFixed(2)}
                    </span>
                    {hasDiscount && (
                      <span className="text-[10px] text-text-muted line-through">
                        ${prod.basePrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-accent-secondary/15 text-accent-secondary border border-accent-secondary/20 flex items-center justify-center group-hover:bg-accent-secondary group-hover:text-text-primary transition-all duration-300 shadow-sm">
                  <ShoppingBag size={14} />
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
