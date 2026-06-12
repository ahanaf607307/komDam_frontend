"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { api } from "@/utils/axios";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import Input from "@/components/ui/input";
import Skeleton from "@/components/ui/skeleton";
import { Tag, Plus, X, Trash2, Calendar, ClipboardList, CheckSquare } from "lucide-react";

interface CouponFormInputs {
  code: string;
  description: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  perUserLimit: number;
  minPurchase: number;
  maxDiscount: number;
  scope: "GLOBAL" | "CATEGORY" | "PRODUCT";
  productIds: string[];
  categoryIds: string[];
}

export default function CouponRules() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  // 1. Fetch Coupons List
  const { data: coupons, isLoading } = useQuery({
    queryKey: ["manager-coupons"],
    queryFn: async () => {
      const res = await api.get("/manager/coupons");
      return res.data.data;
    }
  });

  // 2. Fetch Products and Categories for scope binding
  const { data: products } = useQuery({
    queryKey: ["manager-products-selection"],
    queryFn: async () => {
      const res = await api.get("/manager/products");
      return res.data.data;
    }
  });

  const { data: categories } = useQuery({
    queryKey: ["manager-categories-selection"],
    queryFn: async () => {
      const res = await api.get("/users/categories");
      return res.data.data;
    }
  });

  // 3. Form Setup
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CouponFormInputs>({
    defaultValues: {
      code: "",
      description: "",
      discountType: "PERCENTAGE",
      discountValue: 0,
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      usageLimit: 100,
      perUserLimit: 1,
      minPurchase: 0,
      maxDiscount: 0,
      scope: "GLOBAL",
      productIds: [],
      categoryIds: []
    }
  });

  const selectedScope = watch("scope");

  // 4. Create Coupon Mutation
  const createCouponMutation = useMutation({
    mutationFn: async (data: CouponFormInputs) => {
      const payload: any = {
        code: data.code.toUpperCase().trim(),
        description: data.description || null,
        discountType: data.discountType,
        discountValue: Number(data.discountValue),
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
        usageLimit: Number(data.usageLimit),
        perUserLimit: Number(data.perUserLimit),
        minPurchase: Number(data.minPurchase),
        maxDiscount: data.maxDiscount ? Number(data.maxDiscount) : null,
        scope: data.scope
      };

      if (data.scope === "PRODUCT") {
        payload.productIds = data.productIds;
      } else if (data.scope === "CATEGORY") {
        payload.categoryIds = data.categoryIds;
      }

      const res = await api.post("/manager/coupons", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-coupons"] });
      toast.success("Coupon code successfully registered!");
      setShowForm(false);
      reset();
    },
    onError: (err: any) => {
      const responseData = err.response?.data;
      if (responseData?.errorSource && Array.isArray(responseData.errorSource) && responseData.errorSource.length > 0) {
        const details = responseData.errorSource
          .map((issue: any) => {
            const cleanPath = issue.path.replace("body.", "").charAt(0).toUpperCase() + issue.path.replace("body.", "").slice(1);
            return `• ${cleanPath}: ${issue.message}`;
          })
          .join("\n");
        toast.error(`Validation Failed:\n${details}`, { duration: 6000 });
      } else {
        toast.error(responseData?.message || "Failed to create coupon.");
      }
    }
  });

  // 5. Delete Coupon Mutation
  const deleteCouponMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/manager/coupons/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-coupons"] });
      toast.success("Coupon deleted successfully.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete coupon.");
    }
  });

  const onSubmit = (data: CouponFormInputs) => {
    createCouponMutation.mutate(data);
  };

  const handleDeleteClick = (id: string, code: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to permanently delete coupon <span className="text-accent-primary font-bold">{code}</span>?
        </p>
        <div className="flex justify-end gap-2 mt-1">
          <Button
            size="sm"
            variant="ghost"
            className="!py-1 !px-2.5 !text-[10px] rounded-full"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="danger"
            className="!py-1 !px-2.5 !text-[10px] rounded-full font-bold"
            onClick={() => {
              toast.dismiss(t.id);
              deleteCouponMutation.mutate(id);
            }}
          >
            Delete
          </Button>
        </div>
      </div>
    ), {
      duration: 8000,
      position: "top-center",
      style: {
        background: "#14161b",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        padding: "12px",
        color: "#f8fafc",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
        maxWidth: "350px"
      }
    });
  };

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Coupon Rules Setup
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Configure discount coupon codes, restrict purchase conditions, and associate categories or product items.
          </p>
        </div>

        <Button
          onClick={() => {
            setShowForm(!showForm);
            reset();
          }}
          variant={showForm ? "secondary" : "primary"}
          size="sm"
          leftIcon={showForm ? <X size={16} /> : <Plus size={16} />}
          className="rounded-full shadow-lg"
        >
          {showForm ? "Cancel Creation" : "Create Coupon"}
        </Button>
      </div>

      {/* Deploy Coupon Form Card */}
      {showForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-3xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
            <Tag size={18} /> Register New Coupon Code
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Coupon Code"
                placeholder="e.g. SAVE20"
                error={errors.code?.message}
                {...register("code", { required: "Coupon code is required" })}
              />

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Discount Value Type
                </label>
                <select
                  {...register("discountType")}
                  className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount ($)</option>
                </select>
              </div>

              <Input
                label="Discount Value"
                type="number"
                step="0.01"
                placeholder="e.g. 10 or 150.00"
                error={errors.discountValue?.message}
                {...register("discountValue", { required: "Discount value is required", min: 0.01 })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Start Active Date"
                type="date"
                error={errors.startDate?.message}
                {...register("startDate", { required: "Start date is required" })}
              />

              <Input
                label="Expiration Date"
                type="date"
                error={errors.endDate?.message}
                {...register("endDate", { required: "Expiration date is required" })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <Input
                label="Min Purchase Amount ($)"
                type="number"
                step="0.01"
                {...register("minPurchase", { min: 0 })}
              />

              <Input
                label="Max Discount ($) - Cap"
                type="number"
                step="0.01"
                placeholder="Optional"
                {...register("maxDiscount")}
              />

              <Input
                label="Usage Limit (Total)"
                type="number"
                {...register("usageLimit", { required: "Usage limit is required", min: 1 })}
              />

              <Input
                label="Usage Limit Per User"
                type="number"
                {...register("perUserLimit", { required: "Per user limit is required", min: 1 })}
              />
            </div>

            <Input
              label="Brief Description"
              placeholder="e.g. Get 20% off on electronics with minimum purchase of $100"
              {...register("description")}
            />

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-text-secondary tracking-wide">
                Coupon Applicable Scope
              </label>
              <select
                {...register("scope")}
                className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer"
              >
                <option value="GLOBAL">Global (Applies to all products)</option>
                <option value="CATEGORY">Category Scope (Applies to selected categories)</option>
                <option value="PRODUCT">Product Scope (Applies to selected products)</option>
              </select>
            </div>

            {/* Scope selectors */}
            {selectedScope === "CATEGORY" && (
              <div className="flex flex-col gap-1.5 animate-slide-up">
                <label className="text-xs font-semibold text-text-secondary tracking-wide flex items-center gap-1">
                  Select Applicable Categories
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-bg-input/60 border border-border-color rounded-md p-4 max-h-48 overflow-y-auto">
                  {categories?.map((cat: any) => (
                    <label key={cat.id} className="flex items-center gap-2 text-text-secondary hover:text-text-primary cursor-pointer py-1 font-medium select-none text-[11px]">
                      <input
                        type="checkbox"
                        value={cat.id}
                        className="w-4 h-4 rounded border-border-color text-accent-secondary bg-bg-input focus:ring-accent-secondary/20 cursor-pointer"
                        {...register("categoryIds")}
                      />
                      {cat.name}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {selectedScope === "PRODUCT" && (
              <div className="flex flex-col gap-1.5 animate-slide-up">
                <label className="text-xs font-semibold text-text-secondary tracking-wide flex items-center gap-1">
                  Select Applicable Products
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-bg-input/60 border border-border-color rounded-md p-4 max-h-48 overflow-y-auto">
                  {products?.map((prod: any) => (
                    <label key={prod.id} className="flex items-center gap-2 text-text-secondary hover:text-text-primary cursor-pointer py-1 font-medium select-none text-[11px]">
                      <input
                        type="checkbox"
                        value={prod.id}
                        className="w-4 h-4 rounded border-border-color text-accent-secondary bg-bg-input focus:ring-accent-secondary/20 cursor-pointer"
                        {...register("productIds")}
                      />
                      {prod.name} (SKU: {prod.sku})
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  reset();
                }}
                variant="secondary"
                size="sm"
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCouponMutation.isPending}
                isLoading={createCouponMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                Deploy Coupon Code
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Coupon Registry Table */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <ClipboardList size={18} className="text-accent-secondary" /> Configured Coupon Codes Registry
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !coupons || coupons.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            No coupon rules configured yet. Click "Create Coupon" above to deploy one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Coupon Code</th>
                  <th className="py-3 px-4">Discount Details</th>
                  <th className="py-3 px-4">Scope</th>
                  <th className="py-3 px-4">Min Purchase</th>
                  <th className="py-3 px-4">Usage Limits</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {coupons.map((coupon: any) => {
                  const discountDisplay = coupon.discountType === "PERCENTAGE" 
                    ? `${coupon.discountValue}% Off` 
                    : `$${coupon.discountValue.toFixed(2)} Off`;

                  return (
                    <tr key={coupon.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td className="py-3.5 px-4 font-bold text-accent-primary tracking-wide text-sm">
                        {coupon.code}
                      </td>
                      <td className="py-3.5 px-4 text-text-primary">
                        <div>{discountDisplay}</div>
                        {coupon.description && <div className="text-[10px] text-text-muted mt-0.5 font-medium">{coupon.description}</div>}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={coupon.scope === "GLOBAL" ? "success" : "secondary"} className="capitalize">
                          {coupon.scope.toLowerCase()}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary">
                        ${coupon.minPurchase.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-medium">
                        Total: {coupon.usageLimit} | Per User: {coupon.perUserLimit}
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar size={11} />
                          {new Date(coupon.startDate).toLocaleDateString()} - {new Date(coupon.endDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          onClick={() => handleDeleteClick(coupon.id, coupon.code)}
                          disabled={deleteCouponMutation.isPending}
                          variant="ghost"
                          size="sm"
                          className="!p-1.5 rounded-full text-text-muted hover:text-accent-danger"
                          title="Delete Coupon"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
