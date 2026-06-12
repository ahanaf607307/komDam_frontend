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
import { Percent, Plus, X, Trash2, Calendar, ClipboardList } from "lucide-react";

interface DiscountFormInputs {
  name: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  priority: number;
  scope: "GLOBAL" | "CATEGORY" | "PRODUCT";
  startDate: string;
  endDate: string;
  productIds: string[];
  categoryIds: string[];
}

export default function SaleCampaigns() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  // 1. Fetch Discounts List
  const { data: discounts, isLoading } = useQuery({
    queryKey: ["manager-discounts"],
    queryFn: async () => {
      const res = await api.get("/manager/discounts");
      return res.data.data;
    }
  });

  // 2. Fetch Products and Categories for scope binding
  const { data: products } = useQuery({
    queryKey: ["manager-products-disc-selection"],
    queryFn: async () => {
      const res = await api.get("/manager/products");
      return res.data.data;
    }
  });

  const { data: categories } = useQuery({
    queryKey: ["manager-categories-disc-selection"],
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
  } = useForm<DiscountFormInputs>({
    defaultValues: {
      name: "",
      discountType: "PERCENTAGE",
      discountValue: 0,
      priority: 1,
      scope: "GLOBAL",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      productIds: [],
      categoryIds: []
    }
  });

  const selectedScope = watch("scope");

  // 4. Create Discount Mutation
  const createDiscountMutation = useMutation({
    mutationFn: async (data: DiscountFormInputs) => {
      const payload: any = {
        name: data.name.trim(),
        discountType: data.discountType,
        discountValue: Number(data.discountValue),
        priority: Number(data.priority),
        scope: data.scope,
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString()
      };

      if (data.scope === "PRODUCT") {
        payload.productIds = data.productIds;
      } else if (data.scope === "CATEGORY") {
        payload.categoryIds = data.categoryIds;
      }

      const res = await api.post("/manager/discounts", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-discounts"] });
      toast.success("Discount markdown campaign successfully registered!");
      setShowForm(false);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create markdown discount.");
    }
  });

  // 5. Delete Discount Mutation
  const deleteDiscountMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/manager/discounts/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-discounts"] });
      toast.success("Markdown campaign deleted successfully.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete campaign.");
    }
  });

  const onSubmit = (data: DiscountFormInputs) => {
    createDiscountMutation.mutate(data);
  };

  const handleDeleteClick = (id: string, name: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to permanently delete markdown campaign <span className="text-accent-primary font-bold">{name}</span>?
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
              deleteDiscountMutation.mutate(id);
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
            Markdown Sale Campaigns
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Configure catalog markdown rates, define discount logic rules, and apply scope priority weights.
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
          {showForm ? "Cancel Creation" : "Create Campaign"}
        </Button>
      </div>

      {/* Deploy Form Card */}
      {showForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-3xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
            <Percent size={18} /> Register Markdown Discount Campaign
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Campaign Name"
                placeholder="e.g. Black Friday Deal"
                error={errors.name?.message}
                {...register("name", { required: "Campaign name is required" })}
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
                  <option value="FIXED">Fixed Markdown ($)</option>
                </select>
              </div>

              <Input
                label="Discount Value"
                type="number"
                step="0.01"
                placeholder="e.g. 15 or 50.00"
                error={errors.discountValue?.message}
                {...register("discountValue", { required: "Discount value is required", min: 0.01 })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Priority Weight (Conflicts)
                </label>
                <select
                  {...register("priority")}
                  className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer"
                >
                  <option value="1">Low (Global campaigns - Weight: 1)</option>
                  <option value="2">Medium (Category overrides - Weight: 2)</option>
                  <option value="3">High (Direct Product rules - Weight: 3)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-text-secondary tracking-wide">
                Campaign Scope
              </label>
              <select
                {...register("scope")}
                className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer"
              >
                <option value="GLOBAL">Global (Storewide markdown)</option>
                <option value="CATEGORY">Category Limited</option>
                <option value="PRODUCT">Specific Products Override</option>
              </select>
            </div>

            {/* Scope selection fields */}
            {selectedScope === "CATEGORY" && (
              <div className="flex flex-col gap-1.5 animate-slide-up">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Select Target Categories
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
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Select Target Products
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
                disabled={createDiscountMutation.isPending}
                isLoading={createDiscountMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                Deploy Sale Campaign
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Campaign Registry Table */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <ClipboardList size={18} className="text-accent-secondary" /> Configured Sale Campaigns Registry
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !discounts || discounts.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            No sale markdown campaigns active yet. Click "Create Campaign" above to deploy one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Campaign Name</th>
                  <th className="py-3 px-4">Markdown Amount</th>
                  <th className="py-3 px-4">Scope</th>
                  <th className="py-3 px-4">Conflict Priority</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {discounts.map((discount: any) => {
                  const markdownDisplay = discount.discountType === "PERCENTAGE" 
                    ? `${discount.discountValue}% Off` 
                    : `$${discount.discountValue.toFixed(2)} Markdown`;

                  const priorityLabel = discount.priority === 3 
                    ? "High (Product)" 
                    : discount.priority === 2 
                    ? "Medium (Category)" 
                    : "Low (Global)";

                  return (
                    <tr key={discount.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td className="py-3.5 px-4 font-bold text-accent-primary tracking-wide text-sm">
                        {discount.name}
                      </td>
                      <td className="py-3.5 px-4 text-text-primary font-bold">
                        {markdownDisplay}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={discount.scope === "GLOBAL" ? "success" : "secondary"} className="capitalize">
                          {discount.scope.toLowerCase()}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary">
                        <Badge variant={discount.priority === 3 ? "danger" : discount.priority === 2 ? "warning" : "info"}>
                          {priorityLabel}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar size={11} />
                          {new Date(discount.startDate).toLocaleDateString()} - {new Date(discount.endDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          onClick={() => handleDeleteClick(discount.id, discount.name)}
                          disabled={deleteDiscountMutation.isPending}
                          variant="ghost"
                          size="sm"
                          className="!p-1.5 rounded-full text-text-muted hover:text-accent-danger"
                          title="Delete Campaign"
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
