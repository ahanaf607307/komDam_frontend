"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../context/auth-context";
import { ShoppingBag, Heart, Search, User, LogOut, Menu, X, Shield, Settings, Store } from "lucide-react";
import { api, BACKEND_URL } from "../../utils/axios";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "../../context/language-context";
import NotificationDropdown from "./NotificationDropdown";

function NavbarContent() {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage, t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync search input with URL search parameters
  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  // Fetch cart items using React Query to display live count badge
  const { data: cartData } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const res = await api.get("/users/cart");
      return res.data.data;
    },
    enabled: isAuthenticated && user?.role === "CUSTOMER",
    refetchOnMount: true,
  });

  // Fetch wishlist items using React Query to display live count badge
  const { data: wishlistData } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/users/wishlist");
      return res.data.data;
    },
    enabled: isAuthenticated && user?.role === "CUSTOMER",
    refetchOnMount: true,
  });

  const cartCount = cartData?.items?.reduce((sum: number, item: any) => sum + item.quantity, 0) || 0;
  const wishlistCount = wishlistData?.length || 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/products");
    }
    setMobileMenuOpen(false);
  };

  return (
    <nav className="glass sticky top-0 left-0 right-0 z-40 border-b border-border-color bg-bg-primary/80 backdrop-blur-md transition-all duration-300">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* 1. Branding / Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-title text-2xl font-extrabold tracking-tight bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent group-hover:drop-shadow-[0_0_8px_rgba(0,242,254,0.3)] transition-all">
                komDam
              </span>
            </Link>
          </div>

          {/* 2. Storefront Main Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/products" className="text-sm font-medium text-text-secondary hover:text-accent-primary transition-all">
              {t("browse_products")}
            </Link>
            <Link href="/deals" className="text-sm font-medium text-text-secondary hover:text-accent-primary transition-all flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-secondary animate-pulse" />
              Hot Deals
            </Link>
          </div>

          {/* 3. Global Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
            <input
              type="text"
              placeholder={t("search_placeholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-input/60 border border-border-color hover:border-text-muted text-text-primary rounded-full px-5 py-2 text-sm focus:outline-none focus:border-accent-primary transition-all duration-300 pr-10"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent-primary transition-all">
              <Search size={18} />
            </button>
          </form>

          {/* 4. Action Buttons & Profile */}
          <div className="hidden md:flex items-center gap-4">
            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === "en" ? "bn" : "en")}
              className="px-2.5 py-1 text-xs font-bold border border-border-color rounded-full bg-bg-tertiary text-text-primary hover:border-accent-primary hover:text-accent-primary transition-all"
              title="Change Language / ভাষা পরিবর্তন করুন"
            >
              {language === "en" ? "বাংলা" : "English"}
            </button>

            {/* Wishlist & Cart icons for CUSTOMER role */}
            {isAuthenticated && user?.role === "CUSTOMER" && (
              <>
                <Link href="/dashboard/wishlist" className="relative p-2 text-text-secondary hover:text-accent-primary hover:scale-105 transition-all" title="Wishlist">
                  <Heart size={20} />
                  {wishlistCount > 0 && (
                    <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent-secondary text-[10px] font-bold text-white shadow-md animate-pulse">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                
                <Link href="/cart" className="relative p-2 text-text-secondary hover:text-accent-primary hover:scale-105 transition-all" title="Shopping Cart">
                  <ShoppingBag size={20} />
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent-primary text-[10px] font-bold text-bg-primary shadow-md">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* Notification Dropdown */}
            {isAuthenticated && user?.role !== "SYSTEM_OWNER" && (
              <NotificationDropdown />
            )}

            {/* Authorization Actions */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Manager / Admin Link */}
                {user?.role === "MANAGER" && (
                  <Link
                    href="/manager"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-secondary/10 text-accent-secondary border border-accent-secondary/30 rounded-md hover:bg-accent-secondary/20 transition-all text-xs font-semibold"
                  >
                    <Settings size={14} /> Manager Panel
                  </Link>
                )}
                {user?.role === "SYSTEM_OWNER" && (
                  <Link
                    href="/system-owner"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-primary/10 text-accent-primary border border-accent-primary/30 rounded-md hover:bg-accent-primary/20 transition-all text-xs font-semibold"
                  >
                    <Shield size={14} /> Admin Panel
                  </Link>
                )}
                {user?.role === "CUSTOMER" && (
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-tertiary text-text-primary border border-border-color rounded-md hover:bg-bg-input hover:border-text-secondary transition-all text-xs font-semibold"
                  >
                    <Store size={14} /> {t("my_dashboard")}
                  </Link>
                )}

                {/* Profile Display / Avatar */}
                <div className="flex items-center gap-2 border-l border-border-color pl-3">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl.startsWith("http") ? user.avatarUrl : `${BACKEND_URL}${user.avatarUrl}`}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-border-color"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-accent-secondary/20 text-accent-secondary border border-accent-secondary/30 flex items-center justify-center font-bold text-sm">
                      {user?.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-medium text-text-secondary max-w-[100px] truncate">
                    {user?.name}
                  </span>
                  
                  <button
                    onClick={logout}
                    className="p-1.5 text-text-muted hover:text-accent-danger rounded-full hover:bg-bg-input/60 transition-all"
                    title="Log Out"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-all"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/auth/register"
                  className="gradient-bg hover:opacity-95 text-bg-primary shadow-md btn-glow px-4 py-2 rounded-full text-sm font-semibold transition-all"
                >
                  {t("signup")}
                </Link>
              </div>
            )}
          </div>

          {/* 5. Mobile Menu Toggle Icon */}
          <div className="flex items-center gap-3 md:hidden">
            {isAuthenticated && user?.role === "CUSTOMER" && (
              <Link href="/cart" className="relative p-2 text-text-secondary hover:text-accent-primary transition-all">
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent-primary text-[9px] font-bold text-bg-primary shadow-md">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-text-secondary hover:text-accent-primary transition-all"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* 6. Responsive Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-border-color bg-bg-secondary px-4 py-4 flex flex-col gap-4 animate-slide-up">
          {/* Mobile Language Switcher */}
          <div className="flex justify-between items-center px-2 py-1.5 border-b border-border-color/60 pb-3">
            <span className="text-xs text-text-secondary font-medium">Language / ভাষা</span>
            <button
              onClick={() => {
                setLanguage(language === "en" ? "bn" : "en");
                setMobileMenuOpen(false);
              }}
              className="px-3 py-1 text-xs font-bold border border-border-color rounded-full bg-bg-tertiary text-text-primary"
            >
              {language === "en" ? "বাংলা" : "English"}
            </button>
          </div>

          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder={t("search_placeholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-2 text-sm focus:border-accent-primary"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
              <Search size={16} />
            </button>
          </form>

          {/* Mobile Links */}
          <div className="flex flex-col gap-3 font-medium">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="text-text-secondary hover:text-accent-primary px-2 py-1.5 rounded-md hover:bg-bg-input/40 transition-all"
            >
              {t("browse_products")}
            </Link>
            <Link
              href="/deals"
              onClick={() => setMobileMenuOpen(false)}
              className="text-text-secondary hover:text-accent-primary px-2 py-1.5 rounded-md hover:bg-bg-input/40 transition-all flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent-secondary animate-pulse" />
              Hot Deals
            </Link>
            {isAuthenticated && user?.role === "CUSTOMER" && (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-text-secondary hover:text-accent-primary px-2 py-1.5 rounded-md hover:bg-bg-input/40 transition-all"
                >
                  {t("my_dashboard")}
                </Link>
                <Link
                  href="/dashboard/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-text-secondary hover:text-accent-primary px-2 py-1.5 rounded-md hover:bg-bg-input/40 transition-all"
                >
                  {t("wishlist")} ({wishlistCount})
                </Link>
              </>
            )}
            
            {isAuthenticated && user?.role === "MANAGER" && (
              <Link
                href="/manager"
                onClick={() => setMobileMenuOpen(false)}
                className="text-accent-secondary hover:text-accent-secondary-hover px-2 py-1.5 rounded-md hover:bg-bg-input/40 transition-all font-semibold"
              >
                {t("manager_panel")}
              </Link>
            )}

            {isAuthenticated && user?.role === "SYSTEM_OWNER" && (
              <Link
                href="/system-owner"
                onClick={() => setMobileMenuOpen(false)}
                className="text-accent-primary hover:text-accent-primary-hover px-2 py-1.5 rounded-md hover:bg-bg-input/40 transition-all font-semibold"
              >
                {t("admin_panel")}
              </Link>
            )}
          </div>

          {/* Mobile Auth Button Wrapper */}
          <div className="border-t border-border-color pt-4 flex flex-col gap-2">
            {isAuthenticated ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 px-2">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl.startsWith("http") ? user.avatarUrl : `${BACKEND_URL}${user.avatarUrl}`}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover border border-border-color"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-accent-secondary/20 text-accent-secondary border border-accent-secondary/30 flex items-center justify-center font-bold">
                      {user?.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h4 className="text-sm font-semibold text-text-primary">{user?.name}</h4>
                    <p className="text-xs text-text-muted">{user?.email}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent-danger/10 hover:bg-accent-danger/25 text-accent-danger rounded-md font-semibold text-sm transition-all"
                >
                  <LogOut size={16} /> {t("logout")}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 border border-border-color text-text-primary rounded-md text-sm font-medium hover:bg-bg-input/60 transition-all"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 gradient-bg text-bg-primary rounded-md text-sm font-semibold shadow-md"
                >
                  {t("signup")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={<div className="h-16 bg-bg-primary/80 border-b border-border-color" />}>
      <NavbarContent />
    </Suspense>
  );
}
