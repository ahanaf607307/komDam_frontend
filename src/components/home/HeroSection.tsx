"use client";

import React from "react";
import Button from "../ui/button";
import Badge from "../ui/badge";
import Skeleton from "../ui/skeleton";
import { BACKEND_URL } from "../../utils/axios";
import { useRouter } from "next/navigation";
import { ArrowRight, Star, HelpCircle, ShoppingBag } from "lucide-react";

interface HeroSectionProps {
  featuredProduct: any;
  isLoading: boolean;
  language: string;
  t: any;
}

export default function HeroSection({ featuredProduct, isLoading, language, t }: HeroSectionProps) {
  const router = useRouter();

  const getProductImage = (prod: any) => {
    if (!prod) return "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop";
    if (prod.images && prod.images.length > 0) {
      return prod.images[0].url.startsWith("http") ? prod.images[0].url : `${BACKEND_URL}${prod.images[0].url}`;
    }
    return prod.image || "https://images.unsplash.com/photo-1610832958506-ee56336191d1?q=80&w=600&auto=format&fit=crop";
  };

  const featuredDiscount = featuredProduct?.discount || null;
  const featuredPrice = featuredProduct 
    ? (featuredDiscount ? featuredDiscount.price : featuredProduct.basePrice) 
    : 0;
  const featuredBasePrice = featuredProduct?.basePrice || 0;
  const featuredRating = featuredProduct?.rating || 0;

  return (
    <section className="relative overflow-hidden pt-12 pb-20 border-b border-border-color bg-gradient-to-b from-bg-secondary/40 via-bg-primary to-bg-primary">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent-primary/5 rounded-full filter blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-accent-secondary/5 rounded-full filter blur-[100px] animate-pulse [animation-duration:8s]"></div>

      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16 relative z-10">
        <div className={`grid grid-cols-1 ${(featuredProduct || isLoading) ? "lg:grid-cols-2" : ""} gap-12 items-center`}>
          {/* Left Column: Text & CTA */}
          <div className="text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent-primary/10 border border-accent-primary/20 rounded-full text-accent-primary text-xs font-semibold">
              <span role="img" aria-label="cart">🛒</span> {language === "en" ? "Smart Shopping, Smart Savings" : "সেরা দামে সেরা কেনাকাটা"}
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-title leading-tight text-text-primary">
              {language === "en" ? (
                <>
                  Your Premium <br />
                  <span className="gradient-text">Smart Super Shop</span>
                </>
              ) : (
                <>
                  আপনার বিশ্বস্ত <br />
                  <span className="gradient-text">স্মার্ট সুপার শপ</span>
                </>
              )}
            </h1>
            
            <p className="text-text-secondary text-sm sm:text-base max-w-md leading-relaxed">
              {t("hero_subtitle")}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                onClick={() => router.push("/products")}
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight size={18} />}
                className="rounded-full shadow-lg hover:scale-102 font-semibold"
              >
                {t("order_now")}
              </Button>
              <Button
                onClick={() => {
                  const el = document.getElementById("how-it-works");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                variant="secondary"
                size="lg"
                leftIcon={<HelpCircle size={18} className="text-accent-secondary" />}
                className="rounded-full hover:bg-bg-tertiary font-semibold"
              >
                {t("how_it_works")}
              </Button>
            </div>
          </div>

          {/* Right Column: Visual Campaign Mockup Card */}
          {isLoading ? (
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md p-6 glass rounded-2xl border border-border-color/60 shadow-2xl">
                <Skeleton className="w-full h-56 rounded-xl mb-6" />
                <div className="flex justify-between items-center mb-4">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-6 w-1/4" />
                </div>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-12 w-full mb-6" />
                <div className="flex items-center justify-between border-t border-border-color pt-4">
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                  <Skeleton className="h-10 w-28 rounded-full" />
                </div>
              </div>
            </div>
          ) : featuredProduct ? (
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md p-6 glass rounded-2xl border border-border-color/60 shadow-2xl hover:border-accent-primary/20 transition-all duration-500 hover:scale-[1.01]">
                <div className="absolute -top-3 -right-3 w-20 h-20 bg-accent-secondary/15 rounded-full filter blur-xl"></div>
                
                <img
                  src={getProductImage(featuredProduct)}
                  alt={featuredProduct.name}
                  className="w-full h-56 object-cover rounded-xl border border-border-color mb-6"
                />

                <div className="flex justify-between items-start gap-4 mb-2">
                  <Badge variant="primary">{featuredDiscount ? `${featuredDiscount.percentage}% Flash Discount` : (language === "en" ? "Fresh Choice" : "তাজা পণ্য")}</Badge>
                  {featuredRating > 0 && (
                    <div className="flex items-center gap-1 text-accent-warning text-xs font-semibold">
                      <Star size={14} className="fill-accent-warning" /> {featuredRating.toFixed(1)} (Verified)
                    </div>
                  )}
                </div>

                <h3 className="text-lg font-bold text-text-primary mb-2 font-title">
                  {featuredProduct.name}
                </h3>
                
                {featuredProduct.description && (
                  <p className="text-xs text-text-secondary mb-6 leading-relaxed">
                    {featuredProduct.description}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-border-color pt-4">
                  <div>
                    <span className="text-[10px] text-text-muted font-semibold uppercase tracking-wider">Flash Deal</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-extrabold text-accent-primary font-title">${featuredPrice.toFixed(2)}</span>
                      {featuredDiscount && (
                        <span className="text-xs text-text-muted line-through">${featuredBasePrice.toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={() => router.push(`/products/${featuredProduct.id}`)}
                    variant="purple"
                    size="sm"
                    leftIcon={<ShoppingBag size={14} />}
                    className="rounded-full !text-white"
                  >
                    {language === "en" ? "Shop Now" : "অর্ডার দিন"}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Stats card matching the user's second screenshot */}
        <div className="mt-16 bg-bg-secondary border border-border-color rounded-2xl p-6 shadow-md grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <h4 className="text-xl sm:text-2xl font-extrabold text-accent-primary font-title">
              {language === "en" ? "10,000+" : "১০,০০০+"}
            </h4>
            <p className="text-xs text-text-secondary mt-1 font-medium">
              {language === "en" ? "Local & Foreign Products" : "দেশী ও বিদেশী পণ্য"}
            </p>
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-extrabold text-accent-primary font-title">
              {language === "en" ? "100%" : "১০০%"}
            </h4>
            <p className="text-xs text-text-secondary mt-1 font-medium">
              {language === "en" ? "Fresh & Authentic" : "খাঁটি ও তাজা পণ্য"}
            </p>
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-extrabold text-accent-primary font-title">
              {language === "en" ? "Super Fast" : "অতি দ্রুত"}
            </h4>
            <p className="text-xs text-text-secondary mt-1 font-medium">
              {language === "en" ? "Home Delivery" : "হোম ডেলিভারি"}
            </p>
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-extrabold text-accent-primary font-title">
              {language === "en" ? "5000+" : "৫০০০+"}
            </h4>
            <p className="text-xs text-text-secondary mt-1 font-medium">
              {language === "en" ? "Happy Customers" : "খুশি কাস্টমার"}
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
