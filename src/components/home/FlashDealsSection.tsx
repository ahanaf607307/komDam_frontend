"use client";

import React from "react";
import Card from "../ui/card";
import Badge from "../ui/badge";
import { useRouter } from "next/navigation";
import { BACKEND_URL } from "../../utils/axios";
import { Flame, Star, ShoppingBag, Clock } from "lucide-react";

interface FlashDealsSectionProps {
  discountedProducts: any[];
  language: string;
}

export default function FlashDealsSection({ discountedProducts, language }: FlashDealsSectionProps) {
  const router = useRouter();

  if (discountedProducts.length === 0) return null;

  return (
    <section className="py-16 border-b border-border-color bg-bg-primary relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-accent-danger/5 rounded-full filter blur-[120px] pointer-events-none"></div>
      
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div className="text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent-danger/10 border border-accent-danger/20 rounded-full text-accent-danger text-xs font-bold uppercase tracking-wider mb-3">
              <Flame size={12} className="fill-accent-danger animate-pulse" /> {language === "en" ? "Limited Time Offer" : "সীমিত সময়ের অফার"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-title tracking-tight flex items-center gap-2 text-left">
              ⚡ Super <span className="gradient-text">Flash Deals</span>
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              {language === "en" ? "Grab these amazing discount rates before they run out of stock!" : "স্টক শেষ হওয়ার আগেই লুফে নিন এই অসাধারণ মূল্যছাড়ের অফারগুলো!"}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-bg-secondary border border-border-color rounded-xl p-2 px-3 shadow-sm select-none self-start sm:self-auto">
            <Clock size={16} className="text-accent-danger" />
            <span className="text-xs font-bold text-text-primary tracking-wider uppercase">Ends soon</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {discountedProducts.slice(0, 4).map((prod: any) => {
            const discount = prod.discount;
            const currentPrice = discount.price;
            const rating = prod.rating || 0.0;
            
            const imageSource = prod.images && prod.images.length > 0
              ? (prod.images[0].url.startsWith("http") ? prod.images[0].url : `${BACKEND_URL}${prod.images[0].url}`)
              : (prod.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop");

            return (
              <Card
                key={prod.id}
                onClick={() => router.push(`/products/${prod.id}`)}
                className="overflow-hidden cursor-pointer flex flex-col text-left h-full group border-accent-danger/10 hover:border-accent-danger/30"
              >
                {/* Image slot */}
                <div className="h-48 relative overflow-hidden bg-bg-tertiary border-b border-border-color shrink-0">
                  <img
                    src={imageSource}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-all duration-350"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="danger">-{discount.percentage}% OFF</Badge>
                  </div>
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
                    <h3 className="font-semibold text-text-primary text-sm tracking-tight mb-2 group-hover:text-accent-danger transition-all font-title line-clamp-1">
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
                      <span className="text-[9px] text-accent-danger font-bold uppercase tracking-widest block">Flash Price</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base font-extrabold text-accent-danger font-title">
                          ${currentPrice.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-text-muted line-through">
                          ${prod.basePrice.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-accent-danger/10 text-accent-danger border border-accent-danger/25 flex items-center justify-center group-hover:bg-accent-danger group-hover:text-white transition-all duration-350 shadow-sm">
                      <ShoppingBag size={14} />
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
