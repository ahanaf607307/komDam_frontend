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
import { Boxes, Edit, AlertTriangle, CheckCircle, Search, RefreshCw, Layers } from "lucide-react";

interface InventoryFormInputs {
  totalStock: number;
  availableStock: number;
  lowStockThreshold: number;
}

export default function InventoryStock() {
  const queryClient = useQueryClient();
  const [selectedVariant, setSelectedVariant] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // 1. Fetch Products catalog (which includes variants & inventory)
  const { data: products, isLoading, refetch } = useQuery({
    queryKey: ["manager-products-inventory"],
    queryFn: async () => {
      const res = await api.get("/manager/products");
      return res.data.data;
    }
  });

  // 2. Form Setup
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<InventoryFormInputs>({
    defaultValues: {
      totalStock: 0,
      availableStock: 0,
      lowStockThreshold: 5
    }
  });

  // 3. Update Inventory Mutation
  const updateInventoryMutation = useMutation({
    mutationFn: async ({ variantId, payload }: { variantId: string; payload: InventoryFormInputs }) => {
      const res = await api.patch(`/manager/inventory/${variantId}`, {
        totalStock: Number(payload.totalStock),
        availableStock: Number(payload.availableStock),
        lowStockThreshold: Number(payload.lowStockThreshold)
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-products-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["manager-dashboard-metrics"] });
      toast.success("Inventory metrics successfully saved!");
      setSelectedVariant(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update inventory.");
    }
  });

  const handleEditClick = (variant: any) => {
    setSelectedVariant(variant);
    setValue("totalStock", variant.inventory?.totalStock || 0);
    setValue("availableStock", variant.inventory?.availableStock || 0);
    setValue("lowStockThreshold", variant.inventory?.lowStockThreshold || 5);
  };

  const onSubmit = (data: InventoryFormInputs) => {
    if (selectedVariant?.id) {
      updateInventoryMutation.mutate({
        variantId: selectedVariant.id,
        payload: data
      });
    }
  };

  // Flatten all variants from the products query
  const allVariants = React.useMemo(() => {
    if (!products) return [];
    const list: any[] = [];
    products.forEach((product: any) => {
      if (product.variants && product.variants.length > 0) {
        product.variants.forEach((v: any) => {
          list.push({
            ...v,
            productName: product.name,
            productSku: product.sku
          });
        });
      }
    });
    return list;
  }, [products]);

  // Filter variants based on search
  const filteredVariants = allVariants.filter((v: any) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      v.name.toLowerCase().includes(term) ||
      v.sku.toLowerCase().includes(term) ||
      v.productName.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Inventory Stock Controls
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Audit inventory logs, update total and available warehouse levels, and configure low-stock triggers.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="p-2 border border-border-color rounded-md hover:bg-bg-tertiary/40 hover:text-accent-primary transition-all text-text-muted shrink-0 cursor-pointer"
          title="Refresh Catalog"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Adjust Inventory Form Card */}
      {selectedVariant && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-2xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-2">
            <Boxes size={18} /> Update Stock Metrics
          </h3>
          <p className="text-[11px] text-text-muted mb-6 leading-relaxed">
            Targeting variant <span className="text-text-primary font-bold">{selectedVariant.name}</span> of product <span className="text-text-primary font-bold">{selectedVariant.productName}</span>.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Total Inventory Stock"
                type="number"
                error={errors.totalStock?.message}
                {...register("totalStock", { required: "Total stock is required", min: 0 })}
              />

              <Input
                label="Available Stock (For Sales)"
                type="number"
                error={errors.availableStock?.message}
                {...register("availableStock", { required: "Available stock is required", min: 0 })}
              />

              <Input
                label="Low Warning Threshold"
                type="number"
                error={errors.lowStockThreshold?.message}
                {...register("lowStockThreshold", { required: "Low stock threshold is required", min: 0 })}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                onClick={() => setSelectedVariant(null)}
                variant="secondary"
                size="sm"
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateInventoryMutation.isPending}
                isLoading={updateInventoryMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                Save Stock Settings
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Grid List */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary flex items-center gap-2">
            <Boxes size={18} className="text-accent-secondary" /> Warehouse Stock Logs
          </h3>

          <div className="relative w-full sm:w-72">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
              <Search size={14} />
            </span>
            <input
              type="text"
              placeholder="Search variants by name, SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-bg-input/60 border border-border-color hover:border-text-muted text-text-primary rounded-md pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-accent-primary transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : filteredVariants.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            {searchTerm ? "No stock items found matching query." : "No inventory stock items configured."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Variant SKU</th>
                  <th className="py-3 px-4">Variant Name</th>
                  <th className="py-3 px-4">Parent Product</th>
                  <th className="py-3 px-4">Total Stock</th>
                  <th className="py-3 px-4">Available</th>
                  <th className="py-3 px-4">Reserved</th>
                  <th className="py-3 px-4">Sold</th>
                  <th className="py-3 px-4">State Warning</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {filteredVariants.map((v: any) => {
                  const inv = v.inventory || { totalStock: 0, availableStock: 0, reservedStock: 0, soldStock: 0, lowStockThreshold: 5 };
                  const isLowStock = inv.availableStock <= inv.lowStockThreshold;

                  return (
                    <tr key={v.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td className="py-3.5 px-4 text-text-secondary tracking-mono font-medium">
                        {v.sku}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-text-primary">
                        {v.name}
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-medium">
                        {v.productName}
                      </td>
                      <td className="py-3.5 px-4 text-text-primary">
                        {inv.totalStock} units
                      </td>
                      <td className="py-3.5 px-4 font-bold text-text-primary">
                        {inv.availableStock} units
                      </td>
                      <td className="py-3.5 px-4 text-text-muted">
                        {inv.reservedStock} units
                      </td>
                      <td className="py-3.5 px-4 text-text-muted">
                        {inv.soldStock} units
                      </td>
                      <td className="py-3.5 px-4">
                        {isLowStock ? (
                          <Badge variant="danger" className="flex items-center gap-1 w-fit">
                            <AlertTriangle size={10} /> Low Stock (Limit: {inv.lowStockThreshold})
                          </Badge>
                        ) : (
                          <Badge variant="success" className="flex items-center gap-1 w-fit">
                            <CheckCircle size={10} /> In Stock
                          </Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          onClick={() => handleEditClick(v)}
                          variant="ghost"
                          size="sm"
                          className="!p-1.5 rounded-full hover:text-accent-secondary"
                          title="Adjust Inventory"
                        >
                          <Edit size={14} />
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
