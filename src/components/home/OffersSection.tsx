"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/axios";
import Card from "../ui/card";
import Badge from "../ui/badge";
import Button from "../ui/button";
import Skeleton from "../ui/skeleton";
import { Gift, Calendar, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

interface OffersSectionProps {
  language: string;
}

export default function OffersSection({ language }: OffersSectionProps) {
  const router = useRouter();

  // Fetch campaign offers
  const { data: offers, isLoading } = useQuery({
    queryKey: ["public-offers"],
    queryFn: async () => {
      const res = await api.get("/offers");
      return res.data.data;
    }
  });

  const activeOffers = offers ? offers.filter((o: any) => new Date(o.endDate) >= new Date() && o.isActive) : [];

  if (isLoading) {
    return (
      <section className="py-12 bg-bg-secondary/10 border-b border-border-color">
        <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
          </div>
        </div>
      </section>
    );
  }

  if (activeOffers.length === 0) return null;

  return (
    <section className="py-16 bg-bg-secondary/15 border-b border-border-color">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16 text-left">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold font-title tracking-tight flex items-center gap-2">
              <Gift size={26} className="text-accent-primary animate-bounce" />
              Campaign <span className="gradient-text">Offers & Deals</span>
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              Unlock extra holiday savings and special discounts on our select catalog commodities.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {activeOffers.map((offer: any) => (
            <div
              key={offer.id}
              className="group relative overflow-hidden rounded-2xl border border-border-color bg-bg-secondary p-6 shadow-md transition-all duration-300 hover:shadow-lg flex flex-col justify-between h-56 text-left"
            >
              {/* Decorative side accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent-primary/5 rounded-full filter blur-[40px] pointer-events-none group-hover:bg-accent-primary/10 transition-all"></div>
              
              <div>
                <div className="flex justify-between items-start gap-4">
                  <Badge variant="primary" className="uppercase tracking-widest text-[9px] font-extrabold shadow-sm">
                    🔥 {offer.discountPercentage}% Extra Off
                  </Badge>
                  <span className="text-[10px] text-text-muted flex items-center gap-1 font-semibold">
                    <Calendar size={12} /> Until {new Date(offer.endDate).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold font-title text-text-primary mt-4 tracking-tight group-hover:text-accent-primary transition-all">
                  {offer.title}
                </h3>
                
                <p className="text-xs text-text-secondary mt-2 leading-relaxed line-clamp-2 max-w-lg">
                  {offer.description || "Grab additional savings on our quality-guaranteed organic items during this promotional deal!"}
                </p>
              </div>

              {/* View products button */}
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-border-color/40">
                <span className="text-[10px] text-text-muted font-bold">
                  {offer.products?.length || 0} Products Included
                </span>
                
                <Button
                  onClick={() => router.push(`/products`)} // or customize search filter in future
                  variant="ghost"
                  size="sm"
                  rightIcon={<ArrowRight size={14} />}
                  className="rounded-full text-accent-primary font-bold hover:translate-x-1 transition-transform"
                >
                  Shop Campaign
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
