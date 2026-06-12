"use client";

import React from "react";
import Badge from "../ui/badge";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

interface Category {
  id: string;
  name: string;
  desc: string;
  image: string;
  count: string;
}

interface PromoSectionProps {
  displayCategories: Category[];
  language: string;
}

export default function PromoSection({ displayCategories, language }: PromoSectionProps) {
  const router = useRouter();

  if (displayCategories.length < 2) return null;

  return (
    <section className="py-12 bg-bg-secondary/20 border-b border-border-color">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {displayCategories.slice(0, 2).map((cat, index) => (
            <div
              key={cat.id}
              onClick={() => router.push(`/products?category=${encodeURIComponent(cat.id)}`)}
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
  );
}
