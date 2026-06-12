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
  DollarSign, Users, UserCheck, ShieldCheck, 
  ShoppingBag, ClipboardList, TrendingUp, ChevronRight
} from "lucide-react";

export default function SystemOwnerOverview() {
  const router = useRouter();

  // Fetch administrator dashboard KPIs
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["admin-dashboard-metrics"],
    queryFn: async () => {
      const res = await api.get("/system-owner/dashboard");
      return res.data.data;
    }
  });

  const metrics = dashboardData?.metrics || {
    totalRevenue: 0.0,
    totalOrders: 0,
    totalProducts: 0,
    totalCategories: 0,
    totalUsers: 0,
    totalManagers: 0
  };

  const recentActivities = dashboardData?.recentActivities || [];
  const topSellingProducts = dashboardData?.topSellingProducts || [];

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
          Platform KPIs & Control Panel
        </h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Global analytics, active consumer populations, recruited managers, and audit logs.
        </p>
      </div>

      {/* 1. Global KPI Metrics Grid */}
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
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Global Spends</span>
              <h2 className="text-2xl font-extrabold text-accent-primary font-title">
                ${metrics.totalRevenue.toFixed(2)}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Accumulated platform sales</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-primary/10 text-accent-primary flex items-center justify-center border border-accent-primary/20 shrink-0">
              <DollarSign size={18} />
            </div>
          </Card>

          {/* Active Customers */}
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Active Consumers</span>
              <h2 className="text-2xl font-extrabold text-accent-secondary font-title">
                {metrics.totalUsers}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Registered customer folders</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-secondary/10 text-accent-secondary flex items-center justify-center border border-accent-secondary/20 shrink-0">
              <Users size={18} />
            </div>
          </Card>

          {/* Recruited Managers */}
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Recruited Managers</span>
              <h2 className="text-2xl font-extrabold text-accent-success font-title">
                {metrics.totalManagers}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Department assignees</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-success/10 text-accent-success flex items-center justify-center border border-accent-success/20 shrink-0">
              <UserCheck size={18} />
            </div>
          </Card>

          {/* Platform Orders */}
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Orders Placed</span>
              <h2 className="text-2xl font-extrabold text-accent-warning font-title">
                {metrics.totalOrders}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Total checkout receipts</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent-warning/10 text-accent-warning flex items-center justify-center border border-accent-warning/20 shrink-0">
              <ClipboardList size={18} />
            </div>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. Top Selling Products (Left columns) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-accent-primary" /> Top Performing Products
          </h3>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ) : topSellingProducts.length === 0 ? (
            <div className="p-8 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs bg-bg-secondary/10">
              No product sales captured in orders history yet.
            </div>
          ) : (
            <div className="space-y-3">
              {topSellingProducts.map((prod: any, idx: number) => (
                <div
                  key={idx}
                  className="p-4 bg-bg-secondary/40 border border-border-color rounded-xl flex items-center justify-between gap-4 text-xs font-semibold"
                >
                  <div className="min-w-0 text-left">
                    <span className="text-text-primary font-bold block truncate">{prod.name}</span>
                    <span className="text-[10px] text-text-muted mt-0.5 block truncate">
                      SKU Code: <span className="tracking-mono font-bold text-text-secondary">{prod.sku}</span>
                    </span>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-accent-primary font-extrabold text-sm block font-title">
                      {prod.soldQuantity} sold
                    </span>
                    <span className="text-[8px] text-text-muted uppercase tracking-wider block">
                      Best seller #{idx + 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Platform Administrative Control Actions Shortcuts (Right column) */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase flex items-center gap-2 mb-1">
            <ShieldCheck size={16} className="text-accent-secondary" /> Administrative Controls
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {[
              { name: "Recruit Managers", desc: "Create and allot manager roles", href: "/system-owner/managers", icon: UserCheck, color: "text-accent-success bg-accent-success/10 border-accent-success/20" },
              { name: "Users Directory", desc: "Browse users, active blocks", href: "/system-owner/users", icon: Users, color: "text-accent-secondary bg-accent-secondary/10 border-accent-secondary/20" },
              { name: "Audit & IP Logs", href: "/system-owner/audit-logs", desc: "Audit platform log history", icon: ClipboardList, color: "text-accent-primary bg-accent-primary/10 border-accent-primary/20" }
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
