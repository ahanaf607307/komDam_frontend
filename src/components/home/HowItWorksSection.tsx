"use client";

import React from "react";

interface HowItWorksSectionProps {
  language: string;
  t: any;
}

export default function HowItWorksSection({ language, t }: HowItWorksSectionProps) {
  return (
    <section id="how-it-works" className="py-20 border-t border-border-color bg-bg-secondary/40 text-center">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16">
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
  );
}
