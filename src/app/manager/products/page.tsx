"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { api } from "@/utils/axios";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import Input from "@/components/ui/input";
import Skeleton from "@/components/ui/skeleton";
import { 
  ShoppingBag, Plus, X, Edit, Trash2, Tag, 
  Search, Layers, Box, DollarSign, Package, Eye
} from "lucide-react";

interface VariantInputs {
  name: string;
  sku: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
}

interface ProductFormInputs {
  name: string;
  description: string;
  basePrice: number;
  sku: string;
  weight: number;
  dimensions: string;
  brand: string;
  tagsString: string;
  categories: string[];
  variants: VariantInputs[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

export default function ManageProducts() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);

  // 1. Fetch Products
  const { data: productsData, isLoading } = useQuery({
    queryKey: ["manager-products"],
    queryFn: async () => {
      const res = await api.get("/manager/products");
      return res.data.data;
    }
  });

  // 2. Fetch Categories (using public endpoint)
  const { data: categories } = useQuery({
    queryKey: ["all-categories"],
    queryFn: async () => {
      const res = await api.get("/users/categories");
      return res.data.data;
    }
  });

  // 3. React Hook Form Setup
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProductFormInputs>({
    defaultValues: {
      name: "",
      description: "",
      basePrice: 0,
      sku: "",
      weight: 0,
      dimensions: "",
      brand: "",
      tagsString: "",
      categories: [],
      variants: [],
      seoTitle: "",
      seoDescription: "",
      seoKeywords: ""
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants"
  });

  // 4. Create Product Mutation
  const createProductMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await api.post("/manager/products", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-products"] });
      toast.success("Product created successfully!");
      setShowForm(false);
      setSelectedFiles(null);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create product.");
    }
  });

  // 5. Update Product Mutation
  const updateProductMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const res = await api.patch(`/manager/products/${id}`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-products"] });
      toast.success("Product updated successfully!");
      setShowForm(false);
      setEditingProductId(null);
      setSelectedFiles(null);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update product.");
    }
  });

  // 6. Delete Product Mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/manager/products/${id}`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-products"] });
      toast.success("Product deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete product.");
    }
  });

  const handleEditClick = (product: any) => {
    setEditingProductId(product.id);
    setShowForm(true);

    // Populate values
    setValue("name", product.name);
    setValue("description", product.description);
    setValue("basePrice", product.basePrice);
    setValue("sku", product.sku);
    setValue("weight", product.weight || 0);
    setValue("dimensions", product.dimensions || "");
    setValue("brand", product.brand || "");
    setValue("tagsString", product.tags ? product.tags.join(", ") : "");
    setValue("categories", product.categories ? product.categories.map((c: any) => c.categoryId) : []);
    setValue("seoTitle", product.seoTitle || "");
    setValue("seoDescription", product.seoDescription || "");
    setValue("seoKeywords", product.seoKeywords || "");

    // Clear variants field array since update is simpler on base product properties
    reset({
      name: product.name,
      description: product.description,
      basePrice: product.basePrice,
      sku: product.sku,
      weight: product.weight || 0,
      dimensions: product.dimensions || "",
      brand: product.brand || "",
      tagsString: product.tags ? product.tags.join(", ") : "",
      categories: product.categories ? product.categories.map((c: any) => c.categoryId) : [],
      variants: [], // backend update variant endpoints can be handled separately, base properties update here
      seoTitle: product.seoTitle || "",
      seoDescription: product.seoDescription || "",
      seoKeywords: product.seoKeywords || ""
    });
  };

  const onSubmit = (data: ProductFormInputs) => {
    // Process tags
    const tags = data.tagsString ? data.tagsString.split(",").map(t => t.trim()).filter(Boolean) : [];

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("basePrice", String(data.basePrice));
    formData.append("sku", data.sku);
    if (data.weight) formData.append("weight", String(data.weight));
    if (data.dimensions) formData.append("dimensions", data.dimensions);
    if (data.brand) formData.append("brand", data.brand);

    formData.append("categories", JSON.stringify(data.categories || []));
    formData.append("tags", JSON.stringify(tags));

    if (data.seoTitle) formData.append("seoTitle", data.seoTitle);
    if (data.seoDescription) formData.append("seoDescription", data.seoDescription);
    if (data.seoKeywords) formData.append("seoKeywords", data.seoKeywords);

    // Append newly selected files if any
    if (selectedFiles && selectedFiles.length > 0) {
      for (let i = 0; i < selectedFiles.length; i++) {
        formData.append("images", selectedFiles[i]);
      }
    }

    if (editingProductId) {
      updateProductMutation.mutate({ id: editingProductId, payload: formData });
    } else {
      // Create includes variants
      const variants = data.variants.map(v => ({
        ...v,
        price: Number(v.price),
        stock: Number(v.stock),
        lowStockThreshold: Number(v.lowStockThreshold)
      }));
      formData.append("variants", JSON.stringify(variants));
      createProductMutation.mutate(formData);
    }
  };

  const handleDeleteClick = (id: string, name: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to soft delete product <span className="text-accent-primary font-bold">{name}</span>?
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
              deleteProductMutation.mutate(id);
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

  // Filter products based on search
  const filteredProducts = productsData?.filter((p: any) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      p.name.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      p.brand?.toLowerCase().includes(term)
    );
  }) || [];

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Manage Catalog Products
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Add catalog products, set configurations, and manage variant SKU levels.
          </p>
        </div>

        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingProductId(null);
            setSelectedFiles(null);
            reset();
          }}
          variant={showForm ? "secondary" : "primary"}
          size="sm"
          leftIcon={showForm ? <X size={16} /> : <Plus size={16} />}
          className="rounded-full shadow-lg"
        >
          {showForm ? "Cancel Operation" : "Add Product"}
        </Button>
      </div>

      {/* Product Form Card */}
      {showForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-4xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
            <ShoppingBag size={18} /> {editingProductId ? "Edit Catalog Item" : "Create Catalog Item"}
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-xs font-semibold">
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Product Name"
                placeholder="e.g. Mechanical Gaming Keyboard"
                error={errors.name?.message}
                {...register("name", { required: "Name is required" })}
              />

              <Input
                label="Product SKU Code"
                placeholder="e.g. MECH-KEY-001"
                error={errors.sku?.message}
                {...register("sku", { required: "SKU is required" })}
              />

              <Input
                label="Base Retail Price ($)"
                type="number"
                step="0.01"
                placeholder="e.g. 59.99"
                error={errors.basePrice?.message}
                leftIcon={<DollarSign size={16} />}
                {...register("basePrice", { required: "Price is required", min: 0 })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Brand Manufacturer"
                placeholder="e.g. Logitech"
                {...register("brand")}
              />

              <Input
                label="Product Weight (kg)"
                type="number"
                step="0.01"
                placeholder="e.g. 0.85"
                {...register("weight")}
              />

              <Input
                label="Dimensions (LxWxH cm)"
                placeholder="e.g. 45x15x4"
                {...register("dimensions")}
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-secondary tracking-wide">
                Product Description
              </label>
              <textarea
                placeholder="Enter HTML or Markdown catalog details here..."
                rows={4}
                className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/20"
                {...register("description", { required: "Description is required" })}
              />
              {errors.description && (
                <p className="text-[11px] font-medium text-accent-danger tracking-wide">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Tags and Images */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <Input
                label="Tags (Comma separated)"
                placeholder="e.g. keyboard, gaming, RGB, mechanical"
                helperText="Enter tags separated by commas"
                {...register("tagsString")}
              />

              <div className="flex flex-col gap-1.5 w-full text-left">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Product Images
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-center w-full">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setSelectedFiles(e.target.files)}
                    className="w-full text-xs text-text-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-accent-secondary/15 file:text-accent-secondary hover:file:bg-accent-secondary/25 file:cursor-pointer cursor-pointer bg-bg-input border border-border-color rounded-md py-1.5 px-3 focus:outline-none focus:border-accent-primary"
                  />
                </div>
                <p className="text-[10px] text-text-muted leading-relaxed">
                  Select image files to upload directly (leaves existing images unchanged if left empty).
                </p>
                {selectedFiles && selectedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {Array.from(selectedFiles).map((file, idx) => (
                      <Badge key={idx} variant="primary" className="!text-[8px] !px-1.5">
                        {file.name} ({(file.size / 1024).toFixed(1)} KB)
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Category selection multiselect */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-secondary tracking-wide flex items-center gap-1">
                <Layers size={14} /> Assign Categories
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-bg-input/60 border border-border-color rounded-md p-4 max-h-48 overflow-y-auto">
                {categories?.map((cat: any) => (
                  <label key={cat.id} className="flex items-center gap-2 text-text-secondary hover:text-text-primary cursor-pointer py-1 font-medium select-none text-[11px]">
                    <input
                      type="checkbox"
                      value={cat.id}
                      className="w-4 h-4 rounded border-border-color text-accent-secondary bg-bg-input focus:ring-accent-secondary/20 cursor-pointer"
                      {...register("categories")}
                    />
                    {cat.name}
                  </label>
                ))}
              </div>
            </div>

            {/* Variants Subform - Show only on Create */}
            {!editingProductId && (
              <div className="border-t border-border-color/60 pt-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-2">
                    <Box size={16} className="text-accent-secondary" /> Product Variants configuration
                  </h4>
                  <Button
                    type="button"
                    onClick={() => append({ name: "", sku: "", price: 0, stock: 0, lowStockThreshold: 5 })}
                    variant="secondary"
                    size="sm"
                    className="rounded-full"
                  >
                    Add Variant Option
                  </Button>
                </div>

                {fields.length === 0 ? (
                  <p className="text-[11px] text-text-muted italic bg-bg-input/30 p-4 border border-dashed border-border-color rounded-lg text-center">
                    No custom variants specified. The product will be created as a standard SKU.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {fields.map((field, idx) => (
                      <div key={field.id} className="grid grid-cols-1 sm:grid-cols-6 gap-3 bg-bg-tertiary/20 p-4 border border-border-color rounded-xl relative group">
                        <button
                          type="button"
                          onClick={() => remove(idx)}
                          className="absolute -top-1.5 -right-1.5 bg-accent-danger/20 text-accent-danger border border-accent-danger/30 hover:bg-accent-danger hover:text-text-primary p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                        >
                          <X size={12} />
                        </button>

                        <div className="sm:col-span-2">
                          <Input
                            placeholder="Variant Name (e.g. Red Switches)"
                            {...register(`variants.${idx}.name` as const, { required: "Name required" })}
                          />
                        </div>

                        <div>
                          <Input
                            placeholder="Variant SKU"
                            {...register(`variants.${idx}.sku` as const, { required: "SKU required" })}
                          />
                        </div>

                        <div>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Price ($)"
                            {...register(`variants.${idx}.price` as const, { required: "Price required", valueAsNumber: true })}
                          />
                        </div>

                        <div>
                          <Input
                            type="number"
                            placeholder="Stock Qty"
                            {...register(`variants.${idx}.stock` as const, { required: "Stock required", valueAsNumber: true })}
                          />
                        </div>

                        <div>
                          <Input
                            type="number"
                            placeholder="Low warning"
                            {...register(`variants.${idx}.lowStockThreshold` as const, { required: "Threshold required", valueAsNumber: true })}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SEO Attributes */}
            <div className="border-t border-border-color/60 pt-6 space-y-4">
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                SEO Metadata Configurations
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="SEO Title Tag"
                  placeholder="Meta title for search optimization..."
                  {...register("seoTitle")}
                />
                <Input
                  label="SEO Keywords (Comma separated)"
                  placeholder="gaming keyboard, mechanical keyboard..."
                  {...register("seoKeywords")}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  SEO Meta Description
                </label>
                <textarea
                  placeholder="Meta description for listing snippet..."
                  rows={2}
                  className="w-full bg-bg-input border border-border-color text-text-primary rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/20"
                  {...register("seoDescription")}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProductId(null);
                  setSelectedFiles(null);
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
                disabled={createProductMutation.isPending || updateProductMutation.isPending}
                isLoading={createProductMutation.isPending || updateProductMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                {editingProductId ? "Update Product Properties" : "Deploy Product"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Products Registry List */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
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
                            onClick={() => handleEditClick(p)}
                            variant="ghost"
                            size="sm"
                            className="!p-1.5 rounded-full hover:text-accent-secondary"
                            title="Edit Product"
                          >
                            <Edit size={14} />
                          </Button>
                          <Button
                            onClick={() => handleDeleteClick(p.id, p.name)}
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
    </div>
  );
}
