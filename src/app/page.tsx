"use client";

import React from "react";
import Navbar from "../components/layout/navbar";
import Footer from "../components/layout/footer";
import Button from "../components/ui/button";
import Card from "../components/ui/card";
import Badge from "../components/ui/badge";
import Skeleton from "../components/ui/skeleton";
import { api, BACKEND_URL } from "../utils/axios";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ShoppingBag, ArrowRight, Star, Sparkles, Flame, Tag, Percent, ShieldCheck, Phone, HelpCircle, Truck, CreditCard, Headphones, CheckCircle2, Clock } from "lucide-react";
import { useTranslation } from "../context/language-context";

export default function Home() {
  const router = useRouter();
  const { language, t } = useTranslation();

  // Fetch products from backend via TanStack Query
  const { data: productsData, isLoading } = useQuery({
    queryKey: ["latest-products"],
    queryFn: async () => {
      const res = await api.get("/users/products?limit=8");
      return res.data.data;
    },
  });

  // Fetch popular categories from backend via TanStack Query
  const { data: popularCategoriesData, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ["popular-categories"],
    queryFn: async () => {
      const res = await api.get("/users/categories/popular?limit=4");
      return res.data.data;
    },
  });

  const getCategoryMeta = (slug: string, name: string) => {
    const norm = slug.toLowerCase();
    
    const metaMap: Record<string, {
      enDesc: string;
      bnDesc: string;
      enName: string;
      bnName: string;
      image: string;
    }> = {
      fruits: {
        enName: "Fruits & Vegetables",
        bnName: "ফলমূল ও শাকসবজি",
        enDesc: "Fresh fruits & organic vegetables",
        bnDesc: "তাজা ফল এবং অর্গানিক সবজি",
        image: "https://images.unsplash.com/photo-1610832958506-ee56336191d1?q=80&w=400&auto=format&fit=crop"
      },
      vegetables: {
        enName: "Vegetables & Greens",
        bnName: "শাকসবজি ও শাকপাতা",
        enDesc: "Fresh & organic green vegetables",
        bnDesc: "তাজা এবং অর্গানিক সবুজ শাকসবজি",
        image: "https://images.unsplash.com/photo-1597362925123-77861d3fbac7?q=80&w=400&auto=format&fit=crop"
      },
      cosmetics: {
        enName: "Cosmetics & Beauty",
        bnName: "কসমেটিক্স ও বিউটি",
        enDesc: "Premium makeup & skincare",
        bnDesc: "প্রিমিয়াম মেকআপ ও স্কিনকেয়ার",
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=400&auto=format&fit=crop"
      },
      beauty: {
        enName: "Cosmetics & Beauty",
        bnName: "কসমেটিক্স ও বিউটি",
        enDesc: "Premium makeup & skincare",
        bnDesc: "প্রিমিয়াম মেকআপ ও স্কিনকেয়ার",
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=400&auto=format&fit=crop"
      },
      electronics: {
        enName: "Electronics & Gadgets",
        bnName: "ইলেকট্রনিক্স ও গ্যাজেট",
        enDesc: "Gizmos & smart appliances",
        bnDesc: "স্মার্ট হোম অ্যাপ্লায়েন্স ও গ্যাজেটস",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=400&auto=format&fit=crop"
      },
      gadgets: {
        enName: "Electronics & Gadgets",
        bnName: "ইলেকট্রনিক্স ও গ্যাজেট",
        enDesc: "Gizmos & smart appliances",
        bnDesc: "স্মার্ট হোম অ্যাপ্লায়েন্স ও গ্যাজেটস",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=400&auto=format&fit=crop"
      },
      fashion: {
        enName: "Fashion & Apparel",
        bnName: "ফ্যাশন ও পোশাক",
        enDesc: "Modern trendsetting clothing",
        bnDesc: "আধুনিক ট্রেন্ডসেটিং পোশাক",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=400&auto=format&fit=crop"
      },
      clothing: {
        enName: "Fashion & Apparel",
        bnName: "ফ্যাশন ও পোশাক",
        enDesc: "Modern trendsetting clothing",
        bnDesc: "আধুনিক ট্রেন্ডসেটিং পোশাক",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=400&auto=format&fit=crop"
      }
    };

    for (const key in metaMap) {
      if (norm.includes(key) || key.includes(norm)) {
        const item = metaMap[key];
        return {
          name: language === "en" ? item.enName : item.bnName,
          desc: language === "en" ? item.enDesc : item.bnDesc,
          image: item.image
        };
      }
    }

    return {
      name: name,
      desc: language === "en" ? `Explore our premium selection of ${name}` : `আমাদের প্রিমিয়াম ${name} সংগ্রহ দেখুন`,
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=400&auto=format&fit=crop"
    };
  };

  const popularCategories = popularCategoriesData || [];

  const displayCategories: Array<{
    id: string;
    name: string;
    slug: string;
    desc: string;
    image: string;
    count: string;
  }> = [];

  popularCategories.forEach((cat: any) => {
    if (displayCategories.length < 4) {
      const meta = getCategoryMeta(cat.slug, cat.name);
      displayCategories.push({
        id: cat.id,
        name: meta.name,
        slug: cat.slug,
        desc: meta.desc,
        image: meta.image,
        count: `${cat.productCount || 0} ${language === "en" ? "items" : "টি পণ্য"}`
      });
    }
  });



  const products = productsData || [];
  const featuredProduct = products.length > 0 ? products[0] : null;
  const discountedProducts = products.filter((prod: any) => prod.discount);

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
    <div className="min-h-screen flex flex-col bg-bg-primary">
      {/* 1. Global Navigation */}
      <Navbar />

      {/* 2. Hero Section: Warm Mango campaign banner */}
      <section className="relative overflow-hidden pt-12 pb-20 border-b border-border-color bg-gradient-to-b from-bg-secondary/40 via-bg-primary to-bg-primary">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent-primary/5 rounded-full filter blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-accent-secondary/5 rounded-full filter blur-[100px] animate-pulse [animation-duration:8s]"></div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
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
                      className="rounded-full"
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

      {/* 3. Shop by Category Section */}
      <section className="py-16 border-b border-border-color bg-bg-primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-md mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold font-title tracking-tight mb-3">
              Explore Popular <span className="gradient-text">Categories</span>
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary">
              Jump straight into our catalog of highly curated commodities. Quality guaranteed by verified providers.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {isCategoriesLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="glass border border-border-color rounded-xl overflow-hidden p-0 h-[218px] flex flex-col justify-between">
                    <Skeleton className="h-36 w-full" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))
              : displayCategories.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => router.push(`/products?category=${encodeURIComponent(cat.slug)}`)}
                    className="group cursor-pointer glass border border-border-color rounded-xl overflow-hidden hover:border-accent-primary/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-glow"
                  >
                    <div className="h-36 overflow-hidden relative">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-bg-secondary via-transparent to-transparent"></div>
                    </div>
                    <div className="p-4 text-left">
                      <div className="flex justify-between items-baseline gap-2">
                        <h3 className="font-semibold text-text-primary text-sm tracking-wide font-title group-hover:text-accent-primary transition-all truncate">
                          {cat.name}
                        </h3>
                        <span className="text-[9px] text-accent-secondary font-bold shrink-0">{cat.count}</span>
                      </div>
                      <p className="text-[10px] text-text-muted mt-0.5 line-clamp-1">{cat.desc}</p>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* 3.1 Smart Campaign Promos Section (Dynamic Banners) */}
      {displayCategories.length >= 2 && (
        <section className="py-12 bg-bg-secondary/20 border-b border-border-color">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {displayCategories.slice(0, 2).map((cat, index) => (
                <div
                  key={cat.id}
                  onClick={() => router.push(`/products?category=${encodeURIComponent(cat.slug)}`)}
                  className="group relative overflow-hidden rounded-2xl border border-border-color cursor-pointer shadow-lg transition-all duration-500 hover:scale-[1.01] hover:shadow-2xl h-64 flex items-center p-8 text-left"
                >
                  {/* Background cover image with overlay */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-103 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-bg-primary via-bg-primary/95 to-transparent"></div>

                  <div className="relative z-10 max-w-xs space-y-4">
                    <Badge variant={index === 0 ? "primary" : "secondary"} className="uppercase tracking-widest text-[9px] font-bold">
                      {index === 0 ? (language === "en" ? "Fresh Choice" : "তাজা পছন্দ") : (language === "en" ? "New Arrival" : "নতুন সংগ্রহ")}
                    </Badge>
                    <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight font-title text-text-primary">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">
                      {cat.desc}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-primary group-hover:translate-x-1 transition-transform">
                      {language === "en" ? "Explore Catalog" : "ক্যাটালগ দেখুন"} <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3.2 Dynamic Flash Deals Section */}
      {discountedProducts.length > 0 && (
        <section className="py-16 border-b border-border-color bg-bg-primary relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-accent-danger/5 rounded-full filter blur-[120px] pointer-events-none"></div>
          
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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

              {/* Countdown placeholder that matches UI perfectly */}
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
      )}

      {/* 4. Latest Products Grid Section */}
      <section className="py-16 bg-gradient-to-b from-bg-primary to-bg-secondary/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-title tracking-tight flex items-center gap-2">
                <Flame size={24} className="text-accent-warning fill-accent-warning" /> 
                Latest <span className="gradient-text">Releases</span>
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary mt-1">
                Browse our fresh catalog arrivals directly uploaded by department managers.
              </p>
            </div>
            
            <Button
              onClick={() => router.push("/products")}
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight size={14} />}
              className="rounded-full self-start sm:self-auto"
            >
              View Catalog
            </Button>
          </div>

          {/* Load Skeletons while fetching */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} hoverGlow={false} padding="none" className="overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((prod: any) => {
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
                    <div className="h-48 relative overflow-hidden bg-bg-tertiary border-b border-border-color shrink-0">
                      <img
                        src={imageSource}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-103 transition-all duration-300"
                      />
                      {hasDiscount && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="danger">-{discount.percentage || 15}% OFF</Badge>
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
                          <span className="text-[9px] text-text-muted font-semibold uppercase tracking-widest block">komDam price</span>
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

                        <div className="w-8 h-8 rounded-full bg-accent-secondary/15 text-accent-secondary border border-accent-secondary/20 flex items-center justify-center group-hover:bg-accent-secondary group-hover:text-text-primary transition-all duration-350 shadow-sm">
                          <ShoppingBag size={14} />
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4.1 Why Shop With Us Section */}
      <section className="py-20 bg-bg-secondary/30 border-t border-border-color">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-md mx-auto mb-16">
            <span className="text-[10px] sm:text-xs font-bold text-accent-primary uppercase tracking-widest block mb-2">
              {language === "en" ? "Our Core Values" : "আমাদের প্রতিশ্রুতি"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-title tracking-tight text-text-primary text-center">
              Why Shop With <span className="gradient-text">komDam</span>?
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary mt-2 text-center">
              {language === "en" ? "We stand out by delivering top-notch products and unparalleled customer service." : "আমরা সেরা পণ্য ও চমৎকার গ্রাহক সেবা দিতে প্রতিজ্ঞাবদ্ধ।"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                icon: <CheckCircle2 size={24} className="text-accent-primary" />,
                title: language === "en" ? "100% Quality Assurance" : "১০০% খাঁটি পণ্য",
                desc: language === "en" ? "Sourced directly from verified local suppliers and organic orchards." : "স্থানীয় নির্ভরযোগ্য উৎপাদক ও অর্গানিক বাগান থেকে সরাসরি সংগৃহীত।"
              },
              {
                icon: <Truck size={24} className="text-accent-secondary" />,
                title: language === "en" ? "Super Fast Home Delivery" : "দ্রুত হোম ডেলিভারি",
                desc: language === "en" ? "Dispatching orders within hours. Tracking alerts included at every step." : "অর্ডার করার পর দ্রুত ডেলিভারি টিম পৌঁছে যাবে আপনার ঠিকানায়।"
              },
              {
                icon: <CreditCard size={24} className="text-accent-purple" />,
                title: language === "en" ? "Secure Payments" : "নিরাপদ পেমেন্ট",
                desc: language === "en" ? "Stripe integration for credit cards & Cash on Delivery (COD) options." : "ক্রেডিট কার্ড ও ক্যাশ অন ডেলিভারির মাধ্যমে সম্পূর্ণ নিরাপদ লেনদেন।"
              },
              {
                icon: <Headphones size={24} className="text-accent-warning" />,
                title: language === "en" ? "24/7 Dedicated Support" : "২৪/৭ সার্বক্ষণিক সাপোর্ট",
                desc: language === "en" ? "Friendly support team ready to help resolve any query instantly." : "যেকোনো সাহায্য বা তথ্যের জন্য আমাদের সাপোর্ট টিম সদা প্রস্তুত।"
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className="group flex flex-col items-center md:items-start text-center md:text-left p-6 glass border border-border-color rounded-2xl hover:border-accent-primary/20 transition-all duration-350 hover:scale-102"
              >
                <div className="w-12 h-12 rounded-xl bg-bg-tertiary flex items-center justify-center border border-border-color mb-5 group-hover:scale-110 group-hover:bg-accent-primary/5 transition-all duration-300">
                  {item.icon}
                </div>
                <h3 className="text-sm font-bold text-text-primary mb-2 font-title">{item.title}</h3>
                <p className="text-xs text-text-secondary leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How it works section */}
      <section id="how-it-works" className="py-20 border-t border-border-color bg-bg-secondary/40 text-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-md mx-auto mb-16">
            <span className="text-[10px] sm:text-xs font-bold text-accent-primary uppercase tracking-widest block mb-2">
              {language === "en" ? "4 Easy Steps" : "৪টি সহজ ধাপ"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-title tracking-tight text-text-primary">
              {language === "en" ? "How to Order" : "কিভাবে অর্ডার করবেন"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: "১", title: t("step_1_title"), desc: t("step_1_desc") },
              { step: "২", title: t("step_2_title"), desc: t("step_2_desc") },
              { step: "৩", title: t("step_3_title"), desc: t("step_3_desc") },
              { step: "৪", title: t("step_4_title"), desc: t("step_4_desc") },
            ].map((item, idx) => (
              <div key={idx} className="flex flex-col items-center text-center p-4 relative group">
                <div className="w-12 h-12 rounded-full bg-accent-primary text-white flex items-center justify-center font-bold text-lg mb-6 shadow-md shadow-accent-primary/20 group-hover:scale-105 transition-all">
                  {item.step}
                </div>
                <h3 className="text-base font-bold text-text-primary mb-2 font-title">{item.title}</h3>
                <p className="text-xs text-text-secondary leading-relaxed max-w-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Wholesale / B2B Section */}
      <section className="py-16 border-t border-border-color bg-accent-secondary text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-accent-secondary-hover to-accent-secondary opacity-90"></div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full filter blur-[80px]"></div>
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-left">
            <div className="space-y-4 max-w-2xl">
              <span className="text-[10px] sm:text-xs font-bold text-accent-warning uppercase tracking-widest block">
                B2B / Bulk Order
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-title tracking-tight flex items-center gap-2">
                <span role="img" aria-label="store">🏢</span> {language === "en" ? "Place Wholesale Order" : "হোলসেল অর্ডার দিন"}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                {language === "en" 
                  ? "Shop, restaurant, corporate office, event planner — need products in bulk? Order directly at wholesale rates. Attractive discounts for large volume orders!"
                  : "দোকান, রেস্টুরেন্ট, কর্পোরেট অফিস, ইভেন্ট আয়োজক — বাল্ক পরিমাণে যেকোনো পণ্য প্রয়োজন? বিশেষ পাইকারি মূল্যে সরাসরি অর্ডার করুন। বড় অর্ডারে আকর্ষণীয় ছাড়!"}
              </p>
            </div>
            
            <a
              href="tel:+8801751982727"
              className="flex items-center gap-2 px-6 py-3 bg-accent-warning hover:bg-accent-warning/90 text-accent-secondary-hover font-bold rounded-full shadow-lg transition-all hover:scale-102 whitespace-nowrap"
            >
              <Phone size={16} /> {language === "en" ? "Contact Us →" : "যোগাযোগ করুন →"}
            </a>
          </div>
        </div>
      </section>

      {/* 6. Footer section */}
      <Footer />
    </div>
  );
}
