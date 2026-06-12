"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "bn";

export const translations = {
  en: {
    // Navigation
    browse_products: "Browse Catalog",
    my_dashboard: "My Dashboard",
    login: "Log In",
    signup: "Sign Up",
    logout: "Log Out",
    cart: "Shopping Cart",
    wishlist: "My Wishlist",
    overview: "Overview",
    order_history: "Order History",
    address_book: "Address Book",
    profile_settings: "Profile Settings",
    admin_panel: "Admin Panel",
    manager_panel: "Manager Panel",
    
    // Catalog / Products
    search_placeholder: "Search groceries, cosmetics, electronics...",
    all_products: "All Products",
    filter_by: "Filter By",
    sort_by: "Sort By",
    add_to_cart: "Add to Cart",
    save: "Save",
    saved: "Saved",
    out_of_stock: "Out of Stock",
    in_stock: "In Stock",
    quantity: "Quantity",
    brand: "Brand",
    price: "Price",
    description: "Description",
    specifications: "Technical Details",
    category: "Category",
    reviews: "Customer Reviews",
    write_review: "Write Review",
    rating: "Rating",
    submit_review: "Submit Review",
    
    // Order / Invoice
    invoice_receipt: "Invoice Receipt",
    order_code: "Order",
    grand_total: "Grand Total",
    purchased_items: "Purchased Items",
    delivery_address: "Delivery Address",
    payment_status: "Payment Status",
    method: "Method",
    status: "Status",
    subtotal: "Subtotal",
    shipping_charge: "Shipping Charge",
    sales_tax: "Sales Tax (5%)",
    coupon_discount: "Coupon Discount",
    complete_payment: "Complete Payment via Stripe",
    placed_on: "Placed on",
    back_to_list: "Back to List",
    download_pdf: "Download PDF",
    
    // Home / Hero
    hero_title: "Your Ultimate Smart Super Shop Solutions",
    hero_subtitle: "Order fresh fruits, organic vegetables, premium cosmetics, home essentials & electronics directly at the lowest price points, verified by komDam.",
    order_now: "Shop Now →",
    how_it_works: "How to Order",
    select_category: "Select Category",
    organic: "100% Organic",
    verified: "Quality Verified",
    
    // How it works steps
    step_1_title: "Browse Products",
    step_1_desc: "Choose from groceries, cosmetics, fresh fruits, vegetables or gadgets.",
    step_2_title: "Provide Info",
    step_2_desc: "Review cart items and fill out your shipping address details.",
    step_3_title: "Secure Payment",
    step_3_desc: "Opt for Cash on Delivery, bKash/Nagad, or secure card gates.",
    step_4_title: "Quick Dispatch",
    step_4_desc: "Get fresh, verified commodities delivered directly in record time.",
  },
  bn: {
    // Navigation
    browse_products: "পণ্য সমূহ",
    my_dashboard: "আমার ড্যাশবোর্ড",
    login: "লগইন",
    signup: "রেজিস্ট্রেশন",
    logout: "লগআউট",
    cart: "কার্ট",
    wishlist: "আমার পছন্দের তালিকা",
    overview: "ওভারভিউ",
    order_history: "অর্ডারের ইতিহাস",
    address_book: "ঠিকানা বই",
    profile_settings: "প্রোফাইল সেটিংস",
    admin_panel: "অ্যাডমিন প্যানেল",
    manager_panel: "ম্যানেজার প্যানেল",
    
    // Catalog / Products
    search_placeholder: "ফলমূল, শাকসবজি, কসমেটিক্স, গ্যাজেট খুঁজুন...",
    all_products: "সব পণ্য",
    filter_by: "ফিল্টার",
    sort_by: "সাজানো",
    add_to_cart: "কার্টে যোগ করুন",
    save: "পছন্দ করুন",
    saved: "পছন্দ করা হয়েছে",
    out_of_stock: "স্টক শেষ",
    in_stock: "স্টকে আছে",
    quantity: "পরিমাণ",
    brand: "ব্র্যান্ড",
    price: "মূল্য",
    description: "বিবরণ",
    specifications: "প্রযুক্তিগত বিবরণ",
    category: "ক্যাটাগরি",
    reviews: "গ্রাহক মতামত",
    write_review: "মতামত লিখুন",
    rating: "রেটিং",
    submit_review: "সাবমিট করুন",
    
    // Order / Invoice
    invoice_receipt: "ইনভয়েস রশিদ",
    order_code: "অর্ডার",
    grand_total: "সর্বমোট মূল্য",
    purchased_items: "ক্রয়কৃত পণ্যসমূহ",
    delivery_address: "ডেলিভারি ঠিকানা",
    payment_status: "পেমেন্ট অবস্থা",
    method: "পদ্ধতি",
    status: "অবস্থা",
    subtotal: "উপমোট",
    shipping_charge: "শিপিং চার্জ",
    sales_tax: "ভ্যাট (৫%)",
    coupon_discount: "কুপন ডিসকাউন্ট",
    complete_payment: "স্ট্রাইপের মাধ্যমে পেমেন্ট সম্পন্ন করুন",
    placed_on: "অর্ডার তারিখ",
    back_to_list: "তালিকায় ফিরে যান",
    download_pdf: "পিডিএফ ডাউনলোড",
    
    // Home / Hero
    hero_title: "দেশী ও বিদেশী সেরা পণ্য আপনার দোরগোড়ায়",
    hero_subtitle: "তাজা ফলমূল, শাকসবজি, প্রিমিয়াম কসমেটিক্স, গ্যাজেটস এবং নিত্যপ্রয়োজনীয় সকল পণ্য সবচেয়ে কম দামে, সরাসরি আপনার দোরগোড়ায়।",
    order_now: "এখনই কিনুন →",
    how_it_works: "কিভাবে অর্ডার করবেন",
    select_category: "ক্যাটাগরি নির্বাচন করুন",
    organic: "১০০% খাঁটি ও তাজা",
    verified: "কোয়ালিটি ভেরিফাইড",
    
    // How it works steps
    step_1_title: "পণ্য বাছাই করুন",
    step_1_desc: "নিত্যপ্রয়োজনীয় মুদি সামগ্রী, ফলমূল, কসমেটিক্স বা গ্যাজেটস কার্টে যোগ করুন।",
    step_2_title: "তথ্য দিন",
    step_2_desc: "কার্ট রিভিউ করে নাম, মোবাইল নম্বর ও ডেলিভারি ঠিকানা প্রদান করুন।",
    step_3_title: "পেমেন্ট",
    step_3_desc: "ক্যাশ অন ডেলিভারি, বিকাশ/নগদ অথবা ডেবিট/ক্রেডিট কার্ড বেছে নিন।",
    step_4_title: "ডেলিভারি",
    step_4_desc: "সবচেয়ে কম সময়ে তাজা এবং গুণগত পণ্য সরাসরি পৌঁছে যাবে আপনার ঘরে।",
  }
};

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("preferredLanguage") as Language;
    if (savedLang === "en" || savedLang === "bn") {
      setLanguageState(savedLang);
    } else {
      // Default to Bengali if user browser uses bn or default fallback
      const browserLang = navigator.language;
      if (browserLang.startsWith("bn")) {
        setLanguageState("bn");
      }
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("preferredLanguage", lang);
  };

  const t = (key: keyof typeof translations.en): string => {
    // If not mounted yet or key doesn't exist, fall back to English string
    const langSet = language || "en";
    const dict = translations[langSet];
    return dict[key] || translations.en[key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language: mounted ? language : "en", setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return context;
};
