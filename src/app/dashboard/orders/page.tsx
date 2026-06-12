"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../../../utils/axios";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import Card from "../../../components/ui/card";
import Badge from "../../../components/ui/badge";
import Skeleton from "../../../components/ui/skeleton";
import Button from "../../../components/ui/button";
import { ClipboardList, ArrowLeft, Calendar, FileText, Truck, ShieldCheck, CreditCard, Download } from "lucide-react";

export default function CustomerOrders() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const selectedOrderId = searchParams.get("id") || "";

  // 1. Fetch Order History
  const { data: ordersData, isLoading: listLoading } = useQuery({
    queryKey: ["orders-history"],
    queryFn: async () => {
      const res = await api.get("/users/orders");
      return res.data.data;
    },
    enabled: !selectedOrderId
  });

  // 2. Fetch Single Order Details
  const { data: orderDetail, isLoading: detailLoading } = useQuery({
    queryKey: ["order-details", selectedOrderId],
    queryFn: async () => {
      const res = await api.get(`/users/orders/${selectedOrderId}`);
      return res.data.data;
    },
    enabled: !!selectedOrderId
  });

  const handleBackToList = () => {
    router.push("/dashboard/orders");
  };

  const payNowMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const res = await api.get(`/users/orders/${orderId}/payment-link`);
      return res.data.data;
    },
    onSuccess: (data) => {
      if (data.url) {
        toast.loading("Redirecting to Stripe checkout...");
        window.location.href = data.url;
      } else {
        toast.error("Failed to generate checkout link.");
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to initiate payment.");
    }
  });
  const statusMap: Record<string, "warning" | "info" | "success" | "danger" | "neutral"> = {
    PENDING: "warning",
    PROCESSING: "info",
    CONFIRMED: "info",
    SHIPPED: "info",
    DELIVERED: "success",
    CANCELLED: "danger"
  };  // Rendering loading state for details view
  if (selectedOrderId && detailLoading) {
    return (
      <div className="space-y-6 text-left">
        <Button onClick={handleBackToList} variant="secondary" size="sm" leftIcon={<ArrowLeft size={14} />}>
          Back to List
        </Button>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  // A. Detailed Invoice View
  if (selectedOrderId && orderDetail) {
    const order = orderDetail;
    const shipping = order.shippingAddress || { street: "", city: "", postalCode: "", country: "", phone: "" };
    const payment = order.payment || { gateway: "COD", status: "COD", amount: 0.0 };

    return (
      <div className="space-y-6 text-left animate-slide-up">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
          <div className="flex items-center gap-2">
            <Button
              onClick={handleBackToList}
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft size={14} />}
              className="rounded-full"
            >
              Back to List
            </Button>
            <Button
              onClick={() => window.print()}
              variant="primary"
              size="sm"
              leftIcon={<Download size={14} />}
              className="rounded-full btn-glow animate-pulse-subtle"
            >
              Download PDF
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant={statusMap[order.status] || "neutral"}>{order.status}</Badge>
            <span className="text-[10px] text-text-muted font-bold tracking-mono">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Invoice Summary Card */}
        <Card hoverGlow={false} className="p-8 border border-border-color rounded-2xl relative overflow-hidden bg-bg-secondary/40 printable-invoice-card">
          <div className="absolute top-0 inset-x-0 h-1.5 gradient-bg"></div>

          {/* Invoice Header */}
          <div className="flex flex-col sm:flex-row justify-between border-b border-border-color pb-6 gap-6">
            <div>
              <h2 className="text-xl font-bold font-title text-text-primary tracking-tight">Invoice Receipt</h2>
              <p className="text-xs text-text-muted mt-1 font-mono">Order: <span className="text-accent-primary font-bold">{order.orderNumber}</span></p>
            </div>
            
            <div className="text-left sm:text-right text-xs">
              <span className="text-text-muted uppercase tracking-widest font-semibold block">Grand Total</span>
              <span className="text-2xl font-extrabold text-accent-primary font-title block">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Product Items Table grid */}
          <div className="py-6 border-b border-border-color space-y-4">
            <h3 className="text-xs font-bold font-title text-text-primary uppercase tracking-wider mb-2">Purchased Items</h3>
            <div className="space-y-3">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center text-xs font-medium gap-6">
                  <div className="min-w-0">
                    <span className="text-text-primary font-bold block truncate">{item.variant?.product?.name || "Product Item"}</span>
                    <span className="text-[10px] text-text-muted">
                      Variant: {item.variant?.name} | SKU: {item.variant?.sku} x {item.quantity}
                    </span>
                  </div>
                  <span className="text-text-primary font-bold shrink-0 font-title">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Details Row: Shipping and Payment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 border-b border-border-color text-xs font-medium leading-relaxed">
            {/* Delivery address */}
            <div className="space-y-2">
              <h4 className="text-[10px] text-text-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Truck size={14} className="text-accent-primary" /> Delivery Address
              </h4>
              <p className="text-text-primary font-semibold">{shipping.street}</p>
              <p>{shipping.city}, {shipping.postalCode}</p>
              <p>{shipping.country}</p>
              <p className="text-[10px] text-text-muted mt-2 font-mono">📞 {shipping.phone}</p>
            </div>

            {/* Payment receipt info */}
            <div className="space-y-2">
              <h4 className="text-[10px] text-text-muted font-bold uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard size={14} className="text-accent-secondary" /> Payment Status
              </h4>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Method:</span>
                  <span className="text-text-primary uppercase">{payment.gateway}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className="text-text-primary font-semibold uppercase">{payment.status}</span>
                </div>
                {payment.transactionId && (
                  <div className="flex justify-between">
                    <span>Transaction Code:</span>
                    <span className="text-text-primary tracking-mono">{payment.transactionId}</span>
                  </div>
                )}
                {order.status === "PENDING" && payment.gateway === "STRIPE" && payment.status === "PENDING" && (
                  <Button
                    onClick={() => payNowMutation.mutate(order.id)}
                    isLoading={payNowMutation.isPending}
                    variant="primary"
                    size="sm"
                    className="w-full mt-3 rounded-full shadow-md font-bold text-[10px]"
                  >
                    Complete Payment via Stripe
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Pricing breakdowns details */}
          <div className="pt-6 flex justify-end">
            <div className="w-full sm:w-64 space-y-3 text-xs font-medium text-text-secondary">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-accent-success">
                  <span>Coupon Discount</span>
                  <span>-${order.couponDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Charge</span>
                <span>${order.shippingCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax (5%)</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-border-color pt-3 flex justify-between items-baseline font-bold">
                <span className="text-text-primary">Grand Total</span>
                <span className="text-xl text-accent-primary font-title font-extrabold">${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // B. Orders list View
  return (
    <div className="space-y-6 text-left animate-slide-up">
      <div className="flex items-center gap-2 border-b border-border-color pb-4 mb-4">
        <ClipboardList size={22} className="text-accent-primary" />
        <h1 className="text-xl font-bold font-title">Order Transaction History</h1>
      </div>

      {listLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ) : !ordersData || ordersData.length === 0 ? (
        <div className="glass border border-border-color p-12 rounded-xl text-center flex flex-col items-center justify-center my-6">
          <ClipboardList size={36} className="text-text-muted mb-4" />
          <h3 className="text-base font-bold font-title mb-1">No Orders Placed Yet</h3>
          <p className="text-xs text-text-secondary mb-6 max-w-xs leading-relaxed">
            You haven't checked out any orders. Shop our catalog items to explore deals!
          </p>
          <Button onClick={() => router.push("/products")} variant="primary" size="sm" className="rounded-full">
            Shop Catalog
          </Button>
        </div>
      ) : (
        /* Orders list grids */
        <div className="space-y-4">
          {ordersData.map((order: any) => (
            <Card
              key={order.id}
              onClick={() => router.push(`/dashboard/orders?id=${order.id}`)}
              className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:border-accent-primary/20 bg-bg-secondary/35 border-border-color hover:bg-bg-tertiary/40 transition-all text-left"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-bold text-text-primary tracking-mono font-title">
                    {order.orderNumber}
                  </span>
                  <Badge variant={statusMap[order.status] || "neutral"}>{order.status}</Badge>
                </div>
                
                <div className="flex items-center gap-4 text-[10px] text-text-muted mt-1.5 font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} /> Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText size={12} /> {order.items?.length || 0} product(s)
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-border-color/60 pt-3 sm:pt-0 shrink-0">
                <div className="text-left sm:text-right">
                  <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider block">Total Charged</span>
                  <span className="text-base font-extrabold text-accent-primary font-title">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                </div>

                <div className="text-xs font-semibold px-3 py-1.5 bg-bg-tertiary border border-border-color rounded-md hover:bg-bg-input hover:border-text-secondary transition-all">
                  Invoice
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
