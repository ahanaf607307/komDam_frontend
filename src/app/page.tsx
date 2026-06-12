"use client";

import React from "react";
import Navbar from "../components/layout/navbar";
import Footer from "../components/layout/footer";
import { api, BACKEND_URL } from "../utils/axios";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "../context/language-context";

import HeroSection from "../components/home/HeroSection";
import CategorySection from "../components/home/CategorySection";
import PromoSection from "../components/home/PromoSection";
import FlashDealsSection from "../components/home/FlashDealsSection";
import OffersSection from "../components/home/OffersSection";
import LatestReleasesSection from "../components/home/LatestReleasesSection";
import ValuesSection from "../components/home/ValuesSection";
import HowItWorksSection from "../components/home/HowItWorksSection";
import B2bSection from "../components/home/B2bSection";

export default function Home() {
  const { language, t } = useTranslation();

  // Fetch products from backend via TanStack Query
  const { data: productsData, isLoading } = useQuery({
    queryKey: ["latest-products"],
    queryFn: async () => {
      const res = await api.get("/users/products?limit=8");
      return res.data.data;
    },
  });

  // Fetch only discounted products from backend via TanStack Query
  const { data: discountedProductsData } = useQuery({
    queryKey: ["discounted-products-landing"],
    queryFn: async () => {
      const res = await api.get("/users/products?hasDiscount=true&limit=8");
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

  const getCategoryMeta = (name: string) => {
    const norm = name.toLowerCase();
    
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
    desc: string;
    image: string;
    count: string;
  }> = [];

  popularCategories.forEach((cat: any) => {
    if (displayCategories.length < 4) {
      const meta = getCategoryMeta(cat.name);
      const imgUrl = cat.imageUrl
        ? (cat.imageUrl.startsWith("http") ? cat.imageUrl : `${BACKEND_URL}${cat.imageUrl}`)
        : meta.image;

      displayCategories.push({
        id: cat.id,
        name: meta.name,
        desc: meta.desc,
        image: imgUrl,
        count: `${cat.productCount || 0} ${language === "en" ? "items" : "টি পণ্য"}`
      });
    }
  });

  const products = productsData || [];
  const featuredProduct = products.length > 0 ? products[0] : null;
  const discountedProducts = discountedProductsData || [];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      {/* 1. Global Navigation */}
      <Navbar />

      {/* 2. Hero Section */}
      <HeroSection
        featuredProduct={featuredProduct}
        isLoading={isLoading}
        language={language}
        t={t}
      />

      {/* 3. Shop by Category Section */}
      <CategorySection
        isCategoriesLoading={isCategoriesLoading}
        displayCategories={displayCategories}
      />

      {/* 3.1 Smart Campaign Promos Section */}
      <PromoSection
        displayCategories={displayCategories}
        language={language}
      />

      {/* 3.2 Dynamic Flash Deals Section */}
      <FlashDealsSection
        discountedProducts={discountedProducts}
        language={language}
      />

      {/* 3.3 Active Campaign Offers Section */}
      <OffersSection language={language} />

      {/* 4. Latest Products Grid Section */}
      <LatestReleasesSection
        products={products}
        isLoading={isLoading}
      />

      {/* 4.1 Why Shop With Us Section */}
      <ValuesSection
        language={language}
      />

      {/* 5. How it works section */}
      <HowItWorksSection
        language={language}
        t={t}
      />

      {/* 6. Wholesale / B2B Section */}
      <B2bSection
        language={language}
      />

      {/* 6. Footer section */}
      <Footer />
    </div>
  );
}
