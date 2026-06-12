"use client";

import React from "react";
import Skeleton from "../ui/skeleton";
import { useRouter } from "next/navigation";

interface Category {
  id: string;
  name: string;
  desc: string;
  image: string;
  count: string;
}

interface CategorySectionProps {
  isCategoriesLoading: boolean;
  displayCategories: Category[];
}

export default function CategorySection({ isCategoriesLoading, displayCategories }: CategorySectionProps) {
  const router = useRouter();

  return (
    <section className="py-16 border-b border-border-color bg-bg-primary">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16">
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
                  onClick={() => router.push(`/products?category=${encodeURIComponent(cat.id)}`)}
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
  );
}
