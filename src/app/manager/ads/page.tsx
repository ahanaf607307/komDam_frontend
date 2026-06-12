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
import { Sparkles, Plus, X, Trash2, Calendar, ClipboardList } from "lucide-react";

interface AdFormInputs {
  productId: string;
  title: string;
  banner: string;
  description: string;
  ctaButton: string;
  startDate: string;
  endDate: string;
  priority: number;
}

export default function AdsAndBanners() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  // 1. Fetch Ads List
  const { data: ads, isLoading } = useQuery({
    queryKey: ["manager-ads"],
    queryFn: async () => {
      const res = await api.get("/manager/ads");
      return res.data.data;
    }
  });

  // 2. Fetch Products for campaign target selection
  const { data: products } = useQuery({
    queryKey: ["manager-products-ad-selection"],
    queryFn: async () => {
      const res = await api.get("/manager/products");
      return res.data.data;
    }
  });

  // 3. Form Setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdFormInputs>({
    defaultValues: {
      productId: "",
      title: "",
      banner: "",
      description: "",
      ctaButton: "Shop Now",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      priority: 1
    }
  });

  // 4. Create Ad Mutation
  const createAdMutation = useMutation({
    mutationFn: async (data: AdFormInputs) => {
      const payload = {
        ...data,
        priority: Number(data.priority),
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString()
      };
      const res = await api.post("/manager/ads", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-ads"] });
      toast.success("Promotional ad campaign successfully launched!");
      setShowForm(false);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create ad campaign.");
    }
  });

  // 5. Delete Ad Mutation
  const deleteAdMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/manager/ads/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-ads"] });
      toast.success("Ad campaign deleted successfully.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete ad campaign.");
    }
  });

  const onSubmit = (data: AdFormInputs) => {
    createAdMutation.mutate(data);
  };

  const handleDeleteClick = (id: string, title: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to permanently delete campaign <span className="text-accent-primary font-bold">{title}</span>?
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
              deleteAdMutation.mutate(id);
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
            Featured Ads & Banners
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Launch storefront promotional banners, assign prioritized display indexes, and redirect checkout links.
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
            <Sparkles size={18} /> Configure Ad Campaign Banner
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Campaign Title"
                placeholder="e.g. Upgrade Your Audio Experience"
                error={errors.title?.message}
                {...register("title", { required: "Campaign title is required" })}
              />

              <Input
                label="Banner Image URL"
                placeholder="e.g. https://images.unsplash.com/photo-..."
                error={errors.banner?.message}
                {...register("banner", { required: "Banner image URL is required" })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Target Product Redirect
                </label>
                <select
                  {...register("productId", { required: "Target product is required" })}
                  className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer font-semibold"
                >
                  <option value="">-- Select Target Product SKU --</option>
                  {products?.map((prod: any) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name} (SKU: {prod.sku})
                    </option>
                  ))}
                </select>
                {errors.productId && (
                  <p className="text-[11px] font-medium text-accent-danger tracking-wide mt-1">
                    {errors.productId.message}
                  </p>
                )}
              </div>

              <Input
                label="CTA Button Text"
                placeholder="e.g. Shop Now, Explore, Get Deal"
                error={errors.ctaButton?.message}
                {...register("ctaButton", { required: "CTA text is required" })}
              />

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Display Banner Priority
                </label>
                <select
                  {...register("priority")}
                  className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer"
                >
                  <option value="1">Low (Standard display - Index 1)</option>
                  <option value="2">Medium (Overhead banner - Index 2)</option>
                  <option value="3">High (Hero Carousel - Index 3)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Campaign Active Date"
                type="date"
                error={errors.startDate?.message}
                {...register("startDate", { required: "Start date is required" })}
              />

              <Input
                label="Campaign Expiry Date"
                type="date"
                error={errors.endDate?.message}
                {...register("endDate", { required: "Expiry date is required" })}
              />
            </div>

            <Input
              label="Detailed Campaign Description"
              placeholder="e.g. Save up to 40% on wireless headsets today only"
              {...register("description")}
            />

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
                disabled={createAdMutation.isPending}
                isLoading={createAdMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                Deploy Ad Campaign
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Ads Registry List */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <ClipboardList size={18} className="text-accent-secondary" /> Active Promotional Campaigns
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !ads || ads.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            No active advertisement banners configured yet. Click "Create Campaign" above to deploy one!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {ads.map((ad: any) => {
              const priorityLabel = ad.priority === 3 ? "Hero Display" : ad.priority === 2 ? "Featured Override" : "Standard Promo";

              return (
                <Card
                  key={ad.id}
                  hoverGlow={false}
                  className="flex flex-col justify-between border border-border-color/80 bg-bg-secondary/40 text-xs p-5 relative overflow-hidden group"
                >
                  <button
                    onClick={() => handleDeleteClick(ad.id, ad.title)}
                    disabled={deleteAdMutation.isPending}
                    className="absolute top-3 right-3 bg-accent-danger/10 hover:bg-accent-danger text-text-muted hover:text-text-primary p-2 rounded-full border border-border-color hover:border-accent-danger/30 transition-all opacity-0 group-hover:opacity-100 cursor-pointer shrink-0 z-10"
                    title="Delete Ad Campaign"
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="space-y-4 text-left">
                    <div className="flex justify-between items-start gap-2 pr-6">
                      <Badge variant={ad.priority === 3 ? "danger" : ad.priority === 2 ? "warning" : "info"}>
                        {priorityLabel}
                      </Badge>
                    </div>

                    {/* Banner preview */}
                    <div className="w-full h-32 bg-bg-tertiary border border-border-color rounded-lg overflow-hidden relative">
                      <img src={ad.banner} alt={ad.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-bg-primary/90 to-transparent flex flex-col justify-end p-3 text-left">
                        <span className="text-xs font-extrabold text-text-primary font-title leading-tight line-clamp-1">{ad.title}</span>
                        {ad.description && <span className="text-[10px] text-text-muted line-clamp-1 leading-normal">{ad.description}</span>}
                      </div>
                    </div>

                    <div className="space-y-1.5 font-medium leading-relaxed">
                      <div className="text-text-secondary">
                        🎯 Link target: <span className="text-text-primary font-bold">{ad.product?.name}</span> (SKU: {ad.product?.sku})
                      </div>
                      <div className="text-text-secondary">
                        🔘 CTA Action: <span className="text-accent-primary font-bold">"{ad.ctaButton}"</span>
                      </div>
                      <div className="text-[10px] text-text-muted flex items-center gap-1">
                        <Calendar size={11} /> {new Date(ad.startDate).toLocaleDateString()} - {new Date(ad.endDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
