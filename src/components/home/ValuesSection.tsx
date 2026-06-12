"use client";

import React from "react";
import { CheckCircle2, Truck, CreditCard, Headphones } from "lucide-react";

interface ValuesSectionProps {
  language: string;
}

export default function ValuesSection({ language }: ValuesSectionProps) {
  return (
    <section className="py-20 bg-bg-secondary/30 border-t border-border-color">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16">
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
              desc: language === "en" ? "Sourced directly from verified local suppliers and organic orchards." : "স্থানীয় নির্ভরযোগ্য উৎপাদক ও অর্গানিক সেলারদের থেকে সরাসরি সংগৃহীত।"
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
  );
}
