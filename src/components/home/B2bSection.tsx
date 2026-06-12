"use client";

import React from "react";
import { Phone } from "lucide-react";

interface B2bSectionProps {
  language: string;
}

export default function B2bSection({ language }: B2bSectionProps) {
  return (
    <section className="py-16 border-t border-border-color bg-accent-secondary text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-accent-secondary-hover to-accent-secondary opacity-90"></div>
      <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full filter blur-[80px]"></div>
      
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16 relative z-10">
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
  );
}
