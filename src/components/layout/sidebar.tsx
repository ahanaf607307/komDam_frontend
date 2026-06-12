"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../../context/auth-context";
import { BACKEND_URL } from "@/utils/axios";
import { 
  BarChart3, ShoppingBag, Layers, Boxes, Tag, Percent, Truck, 
  Sparkles, Users, UserCog, FileText, Home, LogOut, ShieldAlert,
  MessageSquare, Gift
} from "lucide-react";

interface SidebarProps {
  type: "manager" | "system-owner";
}

export default function Sidebar({ type }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  // 1. Manager Navigation Links
  const managerLinks = [
    { name: "Overview", href: "/manager", icon: BarChart3 },
    { name: "Categories Builder", href: "/manager/categories", icon: Layers },
    { name: "Manage Products", href: "/manager/products", icon: ShoppingBag },
    { name: "Inventory Stock", href: "/manager/inventory", icon: Boxes },
    { name: "Coupon Rules", href: "/manager/coupons", icon: Tag },
    { name: "Sale Campaigns", href: "/manager/discounts", icon: Percent },
    { name: "Campaign Offers", href: "/manager/offers", icon: Gift },
    { name: "Customer Chats", href: "/manager/chats", icon: MessageSquare },
    { name: "Dispatch Orders", href: "/manager/orders", icon: Truck },
    { name: "Ads & Banners", href: "/manager/ads", icon: Sparkles },
  ];

  // 2. System Owner Navigation Links
  const ownerLinks = [
    { name: "Dashboard", href: "/system-owner", icon: BarChart3 },
    { name: "Recruit Managers", href: "/system-owner/managers", icon: Users },
    { name: "Users Directory", href: "/system-owner/users", icon: UserCog },
    { name: "Audit & IP Logs", href: "/system-owner/audit-logs", icon: FileText },
  ];

  const activeLinks = type === "manager" ? managerLinks : ownerLinks;
  const panelTitle = type === "manager" ? "Manager Area" : "System Administration";
  const accentClass = type === "manager" ? "text-accent-secondary bg-accent-secondary/10" : "text-accent-primary bg-accent-primary/10";
  const activeHoverBorderClass = type === "manager" ? "border-l-4 border-accent-secondary" : "border-l-4 border-accent-primary";

  return (
    <aside className="w-64 glass min-h-screen border-r border-border-color flex flex-col fixed top-0 left-0 bg-bg-secondary/90 z-20">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-border-color">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-title text-xl font-extrabold bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent">
            komDam
          </span>
          <span className="text-[9px] uppercase font-bold tracking-widest bg-bg-tertiary px-1.5 py-0.5 rounded border border-border-color text-text-muted">
            Panel
          </span>
        </Link>
      </div>

      {/* Role Title Section */}
      <div className="px-6 py-4">
        <h2 className="text-[10px] uppercase font-extrabold tracking-widest text-text-muted mb-1">
          {panelTitle}
        </h2>
        <div className="flex items-center gap-2 text-xs font-semibold mt-1">
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border border-white/5 ${accentClass}`}>
            {user?.role}
          </span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        {activeLinks.map((link) => {
          const isActive = pathname === link.href;
          const LinkIcon = link.icon;
          
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group ${
                isActive 
                  ? `${type === "manager" ? "bg-accent-secondary/10 text-accent-secondary" : "bg-accent-primary/10 text-accent-primary"} ${activeHoverBorderClass}` 
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40"
              }`}
            >
              <LinkIcon size={18} className={`transition-all ${isActive ? "" : "text-text-muted group-hover:text-text-primary"}`} />
              {link.name}
            </Link>
          );
        })}
      </nav>

      {/* Quick Storefront exit & Profile panel */}
      <div className="p-4 border-t border-border-color space-y-3">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40 transition-all"
        >
          <Home size={16} className="text-text-muted" />
          Back to Storefront
        </Link>

        {/* Profile Card */}
        <div className="p-3 bg-bg-tertiary/60 border border-border-color rounded-lg flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl.startsWith("http") ? user.avatarUrl : `${BACKEND_URL}${user.avatarUrl}`}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-border-color shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-accent-secondary/20 text-accent-secondary flex items-center justify-center font-bold text-xs shrink-0">
                {user?.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h4 className="text-xs font-semibold text-text-primary truncate">{user?.name}</h4>
              <p className="text-[10px] text-text-muted truncate">{user?.email}</p>
            </div>
          </div>
          
          <button
            onClick={logout}
            className="p-1.5 text-text-muted hover:text-accent-danger rounded-full hover:bg-bg-input/60 transition-all shrink-0"
            title="Log Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
