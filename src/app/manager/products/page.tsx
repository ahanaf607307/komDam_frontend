"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { api } from "@/utils/axios";
import { toast } from "react-hot-toast";
import Button from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import ProductForm from "@/components/manager/ProductForm";
import ProductRegistryTable from "@/components/manager/ProductRegistryTable";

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
  sku?: string;
  weight: number;
  weightUnit?: string;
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
  const [deleteProductData, setDeleteProductData] = useState<{ id: string; name: string } | null>(null);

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
    getValues,
    formState: { errors },
  } = useForm<ProductFormInputs>({
    defaultValues: {
      name: "",
      description: "",
      basePrice: 0,
      sku: "",
      weight: 0,
      weightUnit: "kg",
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
      const responseData = err.response?.data;
      if (responseData?.errorSource && Array.isArray(responseData.errorSource) && responseData.errorSource.length > 0) {
        const details = responseData.errorSource
          .map((issue: any) => {
            let cleanPath = issue.path.replace("body.", "");
            if (cleanPath.startsWith("variants.")) {
              const parts = cleanPath.split(".");
              const index = parseInt(parts[1]) + 1;
              const fieldName = parts[2];
              cleanPath = `Variant ${index} ${fieldName}`;
            }
            cleanPath = cleanPath.charAt(0).toUpperCase() + cleanPath.slice(1);
            return `• ${cleanPath}: ${issue.message}`;
          })
          .join("\n");
        toast.error(`Validation Failed:\n${details}`, { duration: 6000 });
      } else {
        toast.error(responseData?.message || "Failed to create product.");
      }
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
      const responseData = err.response?.data;
      if (responseData?.errorSource && Array.isArray(responseData.errorSource) && responseData.errorSource.length > 0) {
        const details = responseData.errorSource
          .map((issue: any) => {
            let cleanPath = issue.path.replace("body.", "");
            if (cleanPath.startsWith("variants.")) {
              const parts = cleanPath.split(".");
              const index = parseInt(parts[1]) + 1;
              const fieldName = parts[2];
              cleanPath = `Variant ${index} ${fieldName}`;
            }
            cleanPath = cleanPath.charAt(0).toUpperCase() + cleanPath.slice(1);
            return `• ${cleanPath}: ${issue.message}`;
          })
          .join("\n");
        toast.error(`Validation Failed:\n${details}`, { duration: 6000 });
      } else {
        toast.error(responseData?.message || "Failed to update product.");
      }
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
    setValue("weightUnit", product.weightUnit || "kg");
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
      weightUnit: product.weightUnit || "kg",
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
    const tags = data.tagsString ? data.tagsString.split(",").map(t => t.trim()).filter(Boolean) : [];

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("basePrice", String(data.basePrice));
    if (data.sku) formData.append("sku", data.sku);
    if (data.weight) formData.append("weight", String(data.weight));
    if (data.weightUnit) formData.append("weightUnit", data.weightUnit);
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
    setDeleteProductData({ id, name });
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingProductId(null);
    setSelectedFiles(null);
    reset();
  };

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
        <ProductForm
          register={register}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          errors={errors}
          categories={categories}
          editingProductId={editingProductId}
          onCancel={handleFormCancel}
          fields={fields}
          append={append}
          remove={remove}
          selectedFiles={selectedFiles}
          setSelectedFiles={setSelectedFiles}
          isPending={createProductMutation.isPending || updateProductMutation.isPending}
          setValue={setValue}
          getValues={getValues}
        />
      )}

      {/* Products Registry List */}
      <ProductRegistryTable
        products={productsData || []}
        isLoading={isLoading}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
      />

      {/* Dialog for delete confirmation */}
      {deleteProductData && (
        <Dialog open={true} onOpenChange={(open) => !open && setDeleteProductData(null)}>
          <DialogContent className="bg-popover border border-border-color shadow-2xl p-6 text-left max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-base font-bold font-title text-text-primary">
                Confirm Product Deletion
              </DialogTitle>
              <DialogDescription className="text-xs text-text-secondary mt-2">
                Are you sure you want to soft delete product <span className="text-accent-primary font-bold">{deleteProductData.name}</span>? This action can be reversed by system owners.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 flex gap-2 justify-end">
              <Button
                variant="ghost"
                onClick={() => setDeleteProductData(null)}
                size="sm"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  deleteProductMutation.mutate(deleteProductData.id);
                  setDeleteProductData(null);
                }}
                size="sm"
              >
                Delete Product
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
