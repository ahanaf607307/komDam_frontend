"use client";

import React from "react";
import Card from "../ui/card";
import Button from "../ui/button";
import Badge from "../ui/badge";
import Skeleton from "../ui/skeleton";
import { Search, Edit, Trash2, Package } from "lucide-react";

interface ProductRegistryTableProps {
  products: any[];
  isLoading: boolean;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  onEdit: (product: any) => void;
  onDelete: (id: string, name: string) => void;
}

export default function ProductRegistryTable({
  products,
  isLoading,
  searchTerm,
  setSearchTerm,
  onEdit,
  onDelete
}: ProductRegistryTableProps) {
  // Filter products based on search
  const filteredProducts = products.filter((p: any) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      p.name.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      p.brand?.toLowerCase().includes(term)
    );
  });

  return (
    <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary flex items-center gap-2">
          <Package size={18} className="text-accent-secondary" /> Active Product SKUs Registry
        </h3>

        <div className="relative w-full sm:w-72">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
            <Search size={14} />
          </span>
          <input
            type="text"
            placeholder="Search products by SKU, name..."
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
      ) : filteredProducts.length === 0 ? (
        <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
          {searchTerm ? "No products found matching criteria." : "No products onboarded. Click 'Add Product' above!"}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs font-semibold">
            <thead>
              <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Photo</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Base Price</th>
                <th className="py-3 px-4">Brand</th>
                <th className="py-3 px-4">Variants</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-color/40">
              {filteredProducts.map((p: any) => {
                const hasVariants = p.variants && p.variants.length > 0;
                const thumb = p.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=100&auto=format&fit=crop";

                return (
                  <tr key={p.id} className="hover:bg-bg-tertiary/20 transition-all">
                    <td className="py-3 px-4">
                      <div className="w-10 h-10 bg-bg-tertiary border border-border-color rounded overflow-hidden flex items-center justify-center p-0.5">
                        <img src={thumb} alt={p.name} className="max-h-full max-w-full object-contain rounded" />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-text-primary font-bold">
                      {p.name}
                    </td>
                    <td className="py-3 px-4 text-text-secondary tracking-mono font-medium">
                      {p.sku}
                    </td>
                    <td className="py-3 px-4 text-accent-primary font-bold font-title">
                      ${p.basePrice.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-text-muted">
                      {p.brand || "N/A"}
                    </td>
                    <td className="py-3 px-4">
                      {hasVariants ? (
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {p.variants.map((v: any) => (
                            <Badge key={v.id} variant="secondary" className="!text-[8px] !px-1.5 py-0">
                              {v.name} (${v.price})
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-text-muted italic">No variants</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          onClick={() => onEdit(p)}
                          variant="ghost"
                          size="sm"
                          className="!p-1.5 rounded-full hover:text-accent-secondary"
                          title="Edit Product"
                        >
                          <Edit size={14} />
                        </Button>
                        <Button
                          onClick={() => onDelete(p.id, p.name)}
                          variant="ghost"
                          size="sm"
                          className="!p-1.5 rounded-full text-text-muted hover:text-accent-danger"
                          title="Delete Product"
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
  );
}
