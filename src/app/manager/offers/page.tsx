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
import { Gift, Plus, X, Edit2, Trash2, Calendar, ShoppingCart, Percent } from "lucide-react";

interface OfferFormInputs {
  title: string;
  description: string;
  discountPercentage: number;
  startDate: string;
  endDate: string;
  productIds: string[];
}

export default function OffersConsole() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);

  // 1. Fetch Offers
  const { data: offers, isLoading: offersLoading } = useQuery({
    queryKey: ["manager-offers"],
    queryFn: async () => {
      const res = await api.get("/offers");
      return res.data.data;
    }
  });

  // 2. Fetch Products for checklist selection
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["manager-products-list"],
    queryFn: async () => {
      const res = await api.get("/users/products?limit=100");
      return res.data.data;
    }
  });

  const products = productsData || [];

  // 3. Form setup
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm<OfferFormInputs>({
    defaultValues: {
      title: "",
      description: "",
      discountPercentage: 5,
      startDate: "",
      endDate: "",
      productIds: []
    }
  });

  const selectedProductIds = watch("productIds") || [];

  // 4. Create Offer Mutation
  const createOfferMutation = useMutation({
    mutationFn: async (payload: OfferFormInputs) => {
      const res = await api.post("/offers", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-offers"] });
      toast.success("Offer campaign created successfully!");
      setShowForm(false);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create offer campaign.");
    }
  });

  // 5. Update Offer Mutation
  const updateOfferMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: OfferFormInputs }) => {
      const res = await api.patch(`/offers/${id}`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-offers"] });
      toast.success("Offer campaign updated successfully!");
      setShowForm(false);
      setEditingOfferId(null);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update offer campaign.");
    }
  });

  // 6. Delete Offer Mutation
  const deleteOfferMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/offers/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-offers"] });
      toast.success("Offer campaign deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete offer campaign.");
    }
  });

  const handleEditClick = (offer: any) => {
    setEditingOfferId(offer.id);
    setShowForm(true);
    setValue("title", offer.title);
    setValue("description", offer.description || "");
    setValue("discountPercentage", offer.discountPercentage);
    setValue("startDate", new Date(offer.startDate).toISOString().split("T")[0]);
    setValue("endDate", new Date(offer.endDate).toISOString().split("T")[0]);
    setValue("productIds", offer.products ? offer.products.map((p: any) => p.productId) : []);
  };

  const onSubmit = (data: OfferFormInputs) => {
    // Convert text values
    const payload = {
      ...data,
      discountPercentage: Number(data.discountPercentage)
    };

    if (editingOfferId) {
      updateOfferMutation.mutate({ id: editingOfferId, payload });
    } else {
      createOfferMutation.mutate(payload);
    }
  };

  const toggleProductSelect = (productId: string) => {
    const currentList = [...selectedProductIds];
    const index = currentList.indexOf(productId);
    if (index > -1) {
      currentList.splice(index, 1);
    } else {
      currentList.push(productId);
    }
    setValue("productIds", currentList);
  };

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Campaign Offers Console
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Configure extra campaign discounts and map specific items to bulk promotional offers.
          </p>
        </div>

        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingOfferId(null);
            reset();
          }}
          variant={showForm ? "secondary" : "primary"}
          size="sm"
          leftIcon={showForm ? <X size={16} /> : <Plus size={16} />}
          className="rounded-full shadow-lg"
        >
          {showForm ? "Close Creator" : "Create Campaign Offer"}
        </Button>
      </div>

      {/* Creator/Editor Form */}
      {showForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-2xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
            <Gift size={18} /> {editingOfferId ? "Edit Campaign Offer" : "Design Campaign Offer"}
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Campaign Title"
                placeholder="e.g. Eid Extra Discount Offer"
                error={errors.title?.message}
                {...register("title", { required: "Title is required" })}
              />

              <Input
                label="Extra Discount Percentage"
                type="number"
                placeholder="e.g. 10"
                error={errors.discountPercentage?.message}
                {...register("discountPercentage", {
                  required: "Discount is required",
                  min: { value: 1, message: "Discount must be at least 1%" },
                  max: { value: 99, message: "Discount cannot exceed 99%" }
                })}
              />
            </div>

            <Input
              label="Description (Optional)"
              placeholder="e.g. Get additional mango discounts during Eid holidays!"
              error={errors.description?.message}
              {...register("description")}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Start Date"
                type="date"
                error={errors.startDate?.message}
                {...register("startDate", { required: "Start date is required" })}
              />

              <Input
                label="End Date"
                type="date"
                error={errors.endDate?.message}
                {...register("endDate", { required: "End date is required" })}
              />
            </div>

            {/* Product selection list */}
            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold text-text-secondary tracking-wide flex items-center gap-1">
                <ShoppingCart size={14} className="text-accent-primary" /> Target Products in Offer ({selectedProductIds.length} selected)
              </label>

              {productsLoading ? (
                <Skeleton className="h-24 w-full rounded-md" />
              ) : (
                <div className="border border-border-color/60 rounded-lg max-h-40 overflow-y-auto p-3 bg-bg-input grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {products.map((prod: any) => {
                    const isSelected = selectedProductIds.includes(prod.id);
                    return (
                      <div
                        key={prod.id}
                        onClick={() => toggleProductSelect(prod.id)}
                        className={`p-2 rounded border cursor-pointer flex items-center justify-between text-xs transition-all ${
                          isSelected
                            ? "bg-accent-primary/10 border-accent-primary text-text-primary"
                            : "bg-bg-secondary/40 border-border-color/40 hover:border-text-secondary text-text-secondary"
                        }`}
                      >
                        <span className="font-semibold truncate max-w-[180px]">{prod.name}</span>
                        <span className="text-[10px] font-mono text-accent-secondary font-bold">${prod.basePrice}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingOfferId(null);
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
                disabled={createOfferMutation.isPending || updateOfferMutation.isPending}
                isLoading={createOfferMutation.isPending || updateOfferMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                {editingOfferId ? "Update Campaign" : "Launch Campaign"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Offers Table */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <Gift size={18} className="text-accent-secondary" /> Active Campaign Offers Registry
        </h3>

        {offersLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !offers || offers.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            No promotional campaign offers configured in database yet. Click "Create Campaign Offer" to start.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Offer Campaign Title</th>
                  <th className="py-3 px-4">Extra Discount</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Mapped Products</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {offers.map((offer: any) => {
                  const isActive = new Date(offer.endDate) >= new Date();

                  return (
                    <tr key={offer.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td className="py-3.5 px-4 text-text-primary">
                        <div className="font-bold">{offer.title}</div>
                        <div className="text-[10px] text-text-muted mt-0.5">{offer.description || "No description"}</div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-accent-primary">
                        <span className="flex items-center gap-0.5">
                          <Percent size={12} /> {offer.discountPercentage}% Extra
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary">
                        <div className="flex items-center gap-1 font-medium text-[10px]">
                          <Calendar size={12} className="text-text-muted" />
                          {new Date(offer.startDate).toLocaleDateString()} - {new Date(offer.endDate).toLocaleDateString()}
                        </div>
                        <div className="mt-1">
                          {isActive ? (
                            <Badge variant="success" className="scale-90 origin-left">Active</Badge>
                          ) : (
                            <Badge variant="neutral" className="scale-90 origin-left">Expired</Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary font-medium">
                        <span className="bg-bg-tertiary border border-border-color/60 px-2 py-0.5 rounded text-[10px]">
                          {offer.products?.length || 0} Products Mapped
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            onClick={() => handleEditClick(offer)}
                            variant="ghost"
                            size="sm"
                            className="!p-1.5 rounded-full hover:text-accent-secondary"
                            title="Edit Campaign"
                          >
                            <Edit2 size={14} />
                          </Button>
                          <Button
                            onClick={() => {
                              if (confirm(`Are you sure you want to permanently delete campaign "${offer.title}"?`)) {
                                deleteOfferMutation.mutate(offer.id);
                              }
                            }}
                            disabled={deleteOfferMutation.isPending}
                            variant="ghost"
                            size="sm"
                            className="!p-1.5 rounded-full text-text-muted hover:text-accent-danger"
                            title="Delete Campaign"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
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
