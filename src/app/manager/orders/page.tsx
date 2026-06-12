"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/axios";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import Skeleton from "@/components/ui/skeleton";
import { Truck, Search, RefreshCw, Calendar, FileText, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DispatchOrders() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // 1. Fetch Orders
  const { data: orders, isLoading, refetch } = useQuery({
    queryKey: ["manager-orders"],
    queryFn: async () => {
      const res = await api.get("/manager/orders");
      return res.data.data;
    }
  });

  // 2. Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const res = await api.patch(`/manager/orders/${orderId}/status`, { status });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-orders"] });
      queryClient.invalidateQueries({ queryKey: ["manager-dashboard-metrics"] });
      toast.success("Order delivery status successfully transition verified!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update order status.");
    }
  });

  const handleStatusChange = (orderId: string, status: string) => {
    updateStatusMutation.mutate({ orderId, status });
  };

  const toggleExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  // Filter orders based on search
  const filteredOrders = orders?.filter((order: any) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      order.orderNumber.toLowerCase().includes(term) ||
      order.user?.email.toLowerCase().includes(term) ||
      order.user?.name.toLowerCase().includes(term) ||
      order.status.toLowerCase().includes(term)
    );
  }) || [];

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "PENDING": return "warning";
      case "PROCESSING": return "info";
      case "CONFIRMED": return "primary";
      case "SHIPPED": return "secondary";
      case "DELIVERED": return "success";
      case "CANCELLED":
      case "RETURNED":
      case "REFUNDED":
        return "danger";
      default: return "neutral";
    }
  };

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Dispatch Orders Panel
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Transition storefront delivery stages, inspect billing methods, and review checkout details.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="p-2 border border-border-color rounded-md hover:bg-bg-tertiary/40 hover:text-accent-primary transition-all text-text-muted shrink-0 cursor-pointer"
          title="Refresh Orders"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Orders Filter controls */}
      <div className="relative w-full max-w-md">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">
          <Search size={16} />
        </span>
        <input
          type="text"
          placeholder="Search dispatches by Order number, customer name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-bg-input/60 border border-border-color hover:border-text-muted text-text-primary rounded-md pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-accent-primary transition-all duration-300"
        />
      </div>

      {/* Orders List Table Card */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <Truck size={18} className="text-accent-secondary" /> Customer Orders Log
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            {searchTerm ? "No orders found matching criteria." : "No platform purchases configured."}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order: any) => {
              const isExpanded = expandedOrderId === order.id;
              const dateStr = new Date(order.createdAt).toLocaleString();
              const itemsCount = order.items?.reduce((acc: number, item: any) => acc + item.quantity, 0) || 0;

              return (
                <Card key={order.id} hoverGlow={false} className="border border-border-color/80 bg-bg-secondary/40">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 text-xs font-semibold p-1">
                    {/* Basic Order details */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-accent-primary font-title">
                          #{order.orderNumber}
                        </span>
                        <Badge variant={getStatusBadgeVariant(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                      <div className="text-[10px] text-text-muted flex items-center gap-1.5 font-medium">
                        <Calendar size={11} /> {dateStr}
                      </div>
                      <div className="text-text-secondary truncate font-medium">
                        👤 {order.user?.name} ({order.user?.email})
                      </div>
                    </div>

                    {/* Order Prices */}
                    <div className="space-y-1">
                      <div className="text-text-muted text-[10px] uppercase font-bold tracking-wider">Checkout Total</div>
                      <div className="text-base font-extrabold text-text-primary font-title">
                        ${order.totalAmount.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-text-muted font-medium">
                        Method: <span className="text-accent-secondary uppercase font-bold">{order.payment?.gateway}</span> | Status: <span className="font-bold">{order.payment?.status}</span>
                      </div>
                    </div>

                    {/* Status Modifiers & Details Expanders */}
                    <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 border-border-color/60 pt-3 lg:pt-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider hidden sm:inline">Set Stage:</span>
                        <select
                          value={order.status}
                          disabled={updateStatusMutation.isPending}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="bg-bg-input border border-border-color text-text-primary rounded-md px-2 py-1.5 text-[11px] focus:outline-none focus:border-accent-primary cursor-pointer font-bold"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                          <option value="RETURNED">RETURNED</option>
                          <option value="REFUNDED">REFUNDED</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => router.push(`/manager/chats?customerId=${order.user?.id}`)}
                          variant="ghost"
                          size="sm"
                          title={`Message ${order.user?.name} (${order.user?.email})`}
                          className="rounded-full !py-1.5 !px-2.5 !text-[10px] text-accent-secondary hover:bg-accent-secondary/10 border border-accent-secondary/30 hover:border-accent-secondary"
                          leftIcon={<MessageSquare size={11} />}
                        >
                          Contact
                        </Button>

                        <Button
                          onClick={() => toggleExpand(order.id)}
                          variant="secondary"
                          size="sm"
                          className="rounded-full !py-1.5 !px-3 !text-[10px]"
                          rightIcon={isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        >
                          {isExpanded ? "Collapse Details" : `Inspect Items (${itemsCount})`}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Expansion details */}
                  {isExpanded && (
                    <div className="border-t border-border-color/60 mt-4 pt-4 text-xs animate-slide-up space-y-4">
                      {/* Products items detail */}
                      <div className="space-y-2.5">
                        <h4 className="text-[10px] text-text-muted uppercase font-bold tracking-wider mb-2 flex items-center gap-1.5">
                          <FileText size={12} /> Items Checkout List
                        </h4>
                        {order.items?.map((item: any) => (
                          <div key={item.id} className="flex justify-between items-center bg-bg-input/30 p-2.5 rounded-lg border border-border-color/40 text-xs font-semibold">
                            <div className="text-left">
                              <span className="text-text-primary font-bold">{item.variant?.product?.name || "Product SKU Item"}</span>
                              <span className="text-text-muted block text-[10px] mt-0.5">
                                Variant: <span className="text-accent-secondary font-bold">{item.variant?.name}</span> | SKU: {item.variant?.sku}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-text-primary">{item.quantity} units</span>
                              <span className="text-accent-primary font-bold block mt-0.5">${item.price.toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Shipping address details */}
                      {order.shippingAddress && (
                        <div className="bg-bg-tertiary/20 p-3 rounded-lg border border-border-color/40">
                          <h4 className="text-[10px] text-text-muted uppercase font-bold tracking-wider mb-1">
                            Shipping Destination Address
                          </h4>
                          <p className="text-[11px] text-text-secondary leading-normal font-medium">
                            {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                            {order.shippingAddress.state ? `${order.shippingAddress.state}, ` : ""}
                            {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                          </p>
                          <p className="text-[10px] text-text-muted mt-1 font-mono">
                            📞 Contact Phone: {order.shippingAddress.phone}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
