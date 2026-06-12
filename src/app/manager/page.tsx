"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../utils/axios";
import Card from "../../components/ui/card";
import Badge from "../../components/ui/badge";
import Skeleton from "../../components/ui/skeleton";
import Button from "../../components/ui/button";
import { useRouter } from "next/navigation";
import { 
  DollarSign, ShoppingBag, Truck, AlertTriangle, 
  Layers, ChevronRight, Activity, Percent, Tag
} from "lucide-react";

export default function ManagerOverview() {
  const router = useRouter();

  // Fetch manager analytics metrics
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["manager-dashboard-metrics"],
    queryFn: async () => {
      const res = await api.get("/manager/dashboard");
      return res.data.data;
    }
  });

  const metrics = dashboardData?.metrics || {
    totalRevenue: 0.0,
    totalProducts: 0,
    pendingOrders: 0,
    totalCategories: 0,
    totalOrders: 0
  };

  const lowStockAlerts = dashboardData?.lowStockAlerts || [];

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
          Operations Overview
        </h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Monitor your warehouse volumes, inventory thresholds, and active coupon campaigns.
        </p>
      </div>

      {/* 1. Analytics Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Revenue */}
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Total Revenue</span>
              <h2 className="text-2xl font-extrabold text-accent-primary font-title">
                ${metrics.totalRevenue.toFixed(2)}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Verified storefront sales</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-primary/10 text-accent-primary flex items-center justify-center border border-accent-primary/20 shrink-0">
              <DollarSign size={18} />
            </div>
          </Card>
          
          {/* Total Products */}
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Catalog Items</span>
              <h2 className="text-2xl font-extrabold text-accent-secondary font-title">
                {metrics.totalProducts}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Active product SKUs</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-secondary/10 text-accent-secondary flex items-center justify-center border border-accent-secondary/20 shrink-0">
              <ShoppingBag size={18} />
            </div>
          </Card>

          {/* Pending Orders */}
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Pending Dispatches</span>
              <h2 className="text-2xl font-extrabold text-accent-warning font-title">
                {metrics.pendingOrders}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Awaiting dispatch confirmation</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-warning/10 text-accent-warning flex items-center justify-center border border-accent-warning/20 shrink-0">
              <Truck size={18} />
            </div>
          </Card>

          {/* Categories */}
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Category Nodes</span>
              <h2 className="text-2xl font-extrabold text-accent-success font-title">
                {metrics.totalCategories}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Configured taxonomy structures</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-success/10 text-accent-success flex items-center justify-center border border-accent-success/20 shrink-0">
              <Layers size={18} />
            </div>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. Low Stock Alerts Panel (Left columns) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase flex items-center gap-2 mb-1">
            <AlertTriangle size={16} className="text-accent-danger" /> 
            Critical Stock Alerts
          </h3>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ) : lowStockAlerts.length === 0 ? (
            <div className="p-8 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs bg-bg-secondary/10">
              ✅ All variant inventories are sitting safely above warning thresholds.
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockAlerts.map((alert: any, idx: number) => (
                <div
                  key={idx}
                  onClick={() => router.push("/manager/inventory")}
                  className="p-4 bg-accent-danger/5 border border-accent-danger/20 hover:border-accent-danger/40 rounded-xl flex items-center justify-between gap-4 text-xs font-semibold cursor-pointer transition-all"
                >
                  <div className="min-w-0 text-left">
                    <span className="text-text-primary font-bold block truncate">{alert.productName}</span>
                    <span className="text-[10px] text-text-muted mt-0.5 block truncate">
                      SKU: <span className="tracking-mono font-bold text-text-secondary">{alert.sku}</span> | Variant: {alert.variantName}
                    </span>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-accent-danger font-extrabold text-sm block font-title">
                      {alert.availableStock} left
                    </span>
                    <span className="text-[8px] text-text-muted uppercase tracking-wider block font-body">
                      Threshold: {alert.threshold}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Operational Shortcuts Grid (Right column) */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase flex items-center gap-2 mb-1">
            <Activity size={16} className="text-accent-secondary" />
            Control Shortcuts
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {[
              { name: "Catalog CRUD", desc: "Manage catalog products", href: "/manager/products", icon: ShoppingBag, color: "text-accent-primary bg-accent-primary/10 border-accent-primary/20" },
              { name: "Categories Tree", desc: "Build taxonomic builders", href: "/manager/categories", icon: Layers, color: "text-accent-success bg-accent-success/10 border-accent-success/20" },
              { name: "Coupon Codes", desc: "Configure sales code parameters", href: "/manager/coupons", icon: Tag, color: "text-accent-secondary bg-accent-secondary/10 border-accent-secondary/20" },
              { name: "Sale Campaigns", desc: "Toggle product markdown bounds", href: "/manager/discounts", icon: Percent, color: "text-accent-warning bg-accent-warning/10 border-accent-warning/20" }
            ].map((shortcut) => {
              const SIcon = shortcut.icon;
              return (
                <div
                  key={shortcut.name}
                  onClick={() => router.push(shortcut.href)}
                  className="p-4 glass border border-border-color hover:border-text-secondary rounded-xl flex items-center justify-between gap-4 cursor-pointer transition-all text-left"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${shortcut.color}`}>
                      <SIcon size={18} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-text-primary font-title tracking-tight truncate">{shortcut.name}</h4>
                      <p className="text-[10px] text-text-muted mt-0.5 truncate">{shortcut.desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-text-muted shrink-0" />
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
