"use client";

import React from "react";
import { useAuth } from "../../context/auth-context";
import { useQuery } from "@tanstack/react-query";
import { api, BACKEND_URL } from "../../utils/axios";
import Card from "../../components/ui/card";
import Badge from "../../components/ui/badge";
import Skeleton from "../../components/ui/skeleton";
import Button from "../../components/ui/button";
import { useRouter } from "next/navigation";
import { 
  ShoppingBag, CreditCard, Clock, Activity, ArrowRight, User
} from "lucide-react";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  // Fetch customer dashboard analytics
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["customer-dashboard-metrics"],
    queryFn: async () => {
      const res = await api.get("/users/dashboard");
      return res.data.data;
    }
  });

  const metrics = dashboardData?.metrics || { totalOrders: 0, totalSpending: 0.0 };
  const recentOrders = dashboardData?.recentOrders || [];
  const activityLogs = dashboardData?.activityLogs || [];

  return (
    <div className="space-y-8 text-left">
      {/* 1. Welcome Card Banner */}
      <Card hoverGlow={false} className="p-6 bg-gradient-to-r from-bg-secondary to-bg-tertiary border-border-color flex flex-col sm:flex-row justify-between items-center gap-6 relative overflow-hidden">
        <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-accent-primary/5 rounded-full filter blur-xl"></div>
        <div className="absolute -top-10 -right-10 w-44 h-44 bg-accent-secondary/5 rounded-full filter blur-xl"></div>

        <div className="flex items-center gap-4 relative z-10 w-full sm:w-auto">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl.startsWith("http") ? user.avatarUrl : `${BACKEND_URL}${user.avatarUrl}`}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-accent-primary shadow-lg shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-accent-primary/10 text-accent-primary border-2 border-accent-primary/30 flex items-center justify-center font-bold text-2xl shrink-0">
              {user?.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight font-title text-text-primary">
              Welcome back, <span className="gradient-text">{user?.name}</span>!
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Securely logged in as <span className="text-accent-primary font-bold">{user?.role}</span>
            </p>
          </div>
        </div>

        <Button
          onClick={() => router.push("/products")}
          variant="outline"
          size="sm"
          rightIcon={<ArrowRight size={14} />}
          className="rounded-full self-start sm:self-auto shrink-0 relative z-10"
        >
          Explore Shop
        </Button>
      </Card>

      {/* 2. Metrics Statistics Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Lifetime Orders</span>
              <h2 className="text-3xl font-extrabold text-accent-primary font-title">
                {metrics.totalOrders}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Orders dispatched successfully</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-accent-primary/10 text-accent-primary flex items-center justify-center border border-accent-primary/20">
              <ShoppingBag size={20} />
            </div>
          </Card>
          
          <Card hoverGlow={false} className="p-5 flex items-center justify-between bg-bg-secondary/40 border border-border-color">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Lifetime Spends</span>
              <h2 className="text-3xl font-extrabold text-accent-secondary font-title">
                ${metrics.totalSpending.toFixed(2)}
              </h2>
              <p className="text-[9px] text-text-muted font-medium">Total verified transactions</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-accent-secondary/10 text-accent-secondary flex items-center justify-center border border-accent-secondary/20">
              <CreditCard size={20} />
            </div>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 3. Recent Transaction Orders list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase flex items-center gap-2">
              <Clock size={16} className="text-accent-primary" /> Recent Transactions
            </h3>
            {recentOrders.length > 0 && (
              <button
                onClick={() => router.push("/dashboard/orders")}
                className="text-[10px] text-accent-primary hover:text-accent-primary-hover font-semibold uppercase tracking-wider flex items-center gap-1 transition-all"
              >
                View History <ArrowRight size={12} />
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-8 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
              No orders placed yet. Shop our storefront catalog to make your first transaction!
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order: any) => {
                const statusMap: Record<string, "warning" | "info" | "success" | "danger" | "neutral"> = {
                  PENDING: "warning",
                  PROCESSING: "info",
                  CONFIRMED: "info",
                  SHIPPED: "info",
                  DELIVERED: "success",
                  CANCELLED: "danger"
                };
                return (
                  <div
                    key={order.id}
                    onClick={() => router.push(`/dashboard/orders?id=${order.id}`)}
                    className="p-4 bg-bg-secondary/40 border border-border-color rounded-xl flex items-center justify-between text-xs font-semibold cursor-pointer hover:border-accent-primary/20 hover:bg-bg-tertiary/40 transition-all gap-4 text-left"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-text-primary font-bold tracking-mono">{order.orderNumber}</span>
                        <Badge variant={statusMap[order.status] || "neutral"}>{order.status}</Badge>
                      </div>
                      <span className="text-[10px] text-text-muted">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-accent-primary font-bold block font-title text-sm">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                      <span className="text-[9px] text-text-muted uppercase tracking-wider">
                        {order.payment?.gateway || "COD"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Activity Logs list column */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase flex items-center gap-2 mb-1">
            <Activity size={16} className="text-accent-secondary" /> Activity Logs
          </h3>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ) : activityLogs.length === 0 ? (
            <div className="p-8 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
              No recent logs recorded.
            </div>
          ) : (
            <div className="glass border border-border-color rounded-xl p-4 max-h-72 overflow-y-auto space-y-3.5 pr-2">
              {activityLogs.map((log: any) => (
                <div key={log.id} className="text-[11px] leading-relaxed text-left space-y-0.5 border-b border-border-color/40 pb-2.5 last:border-b-0 last:pb-0">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-text-primary font-bold capitalize tracking-wide">{log.action.replace(/_/g, " ")}</span>
                    <span className="text-[8px] text-text-muted">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-text-secondary text-[10px]">{log.details}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
