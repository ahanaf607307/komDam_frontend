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
import { Layers, Plus, X, Edit2, Trash2, FolderPlus, FolderOpen } from "lucide-react";

interface CategoryFormInputs {
  name: string;
  slug: string;
  parentId: string;
}

export default function CategoriesBuilder() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // 1. Fetch Categories
  const { data: categories, isLoading } = useQuery({
    queryKey: ["manager-categories"],
    queryFn: async () => {
      const res = await api.get("/users/categories");
      return res.data.data;
    }
  });

  // 2. React Hook Form Setup
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CategoryFormInputs>({
    defaultValues: {
      name: "",
      slug: "",
      parentId: ""
    }
  });

  // 3. Create Category Mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (payload: CategoryFormInputs) => {
      const body: any = { name: payload.name, slug: payload.slug };
      if (payload.parentId) body.parentId = payload.parentId;
      const res = await api.post("/manager/categories", body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-categories"] });
      toast.success("Category created successfully!");
      setShowForm(false);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create category.");
    }
  });

  // 4. Update Category Mutation
  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: CategoryFormInputs }) => {
      const body: any = { name: payload.name, slug: payload.slug };
      body.parentId = payload.parentId || null;
      const res = await api.patch(`/manager/categories/${id}`, body);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-categories"] });
      toast.success("Category updated successfully!");
      setShowForm(false);
      setEditingCategoryId(null);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update category.");
    }
  });

  // 5. Delete Category Mutation
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/manager/categories/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-categories"] });
      toast.success("Category deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete category.");
    }
  });

  const handleEditClick = (cat: any) => {
    setEditingCategoryId(cat.id);
    setShowForm(true);
    setValue("name", cat.name);
    setValue("slug", cat.slug);
    setValue("parentId", cat.parentId || "");
  };

  const onSubmit = (data: CategoryFormInputs) => {
    if (editingCategoryId) {
      updateCategoryMutation.mutate({ id: editingCategoryId, payload: data });
    } else {
      createCategoryMutation.mutate(data);
    }
  };

  const handleDeleteClick = (id: string, name: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to permanently delete category <span className="text-accent-primary font-bold">{name}</span>?
        </p>
        <p className="text-[10px] text-accent-danger font-medium -mt-1 leading-normal">
          ⚠️ Deleting this category will delete all subcategories and categorization bounds!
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
              deleteCategoryMutation.mutate(id);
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

  // Find parent name for display
  const getParentName = (parentId: string) => {
    if (!categories) return "N/A";
    const parent = categories.find((c: any) => c.id === parentId);
    return parent ? parent.name : "N/A";
  };

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Categories Builder
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Construct product taxonomies, define slugs, and establish hierarchy levels.
          </p>
        </div>

        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingCategoryId(null);
            reset();
          }}
          variant={showForm ? "secondary" : "primary"}
          size="sm"
          leftIcon={showForm ? <X size={16} /> : <Plus size={16} />}
          className="rounded-full shadow-lg"
        >
          {showForm ? "Cancel Builder" : "Create Category"}
        </Button>
      </div>

      {/* Form Card */}
      {showForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
            <FolderPlus size={18} /> {editingCategoryId ? "Edit Taxonomy Node" : "Create Taxonomy Node"}
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Category Name"
                placeholder="e.g. Mechanical Keyboards"
                error={errors.name?.message}
                {...register("name", { required: "Name is required" })}
              />

              <Input
                label="Slug Path URL"
                placeholder="e.g. mechanical-keyboards"
                error={errors.slug?.message}
                {...register("slug", { required: "Slug is required" })}
              />
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-text-secondary tracking-wide">
                Parent Category (Optional)
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-text-muted select-none pointer-events-none">
                  <Layers size={16} />
                </span>
                <select
                  {...register("parentId")}
                  className="w-full bg-bg-input border border-border-color text-text-primary rounded-md pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer"
                >
                  <option value="">-- No Parent (Root Level Category) --</option>
                  {categories
                    ?.filter((c: any) => c.id !== editingCategoryId) // prevent self-hierarchy loops
                    .map((cat: any) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingCategoryId(null);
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
                disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                isLoading={createCategoryMutation.isPending || updateCategoryMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                {editingCategoryId ? "Update Node" : "Create Node"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Categories Grid Table */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <FolderOpen size={18} className="text-accent-secondary" /> Registered Taxonomy Nodes Registry
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !categories || categories.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            No taxonomy categories configured in database yet. Click "Create Category" to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Category Name</th>
                  <th className="py-3 px-4">Slug URL</th>
                  <th className="py-3 px-4">Parent Category</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {categories.map((cat: any) => {
                  return (
                    <tr key={cat.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td className="py-3.5 px-4 font-bold text-text-primary flex items-center gap-2">
                        <Layers size={14} className="text-text-muted" />
                        {cat.name}
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary tracking-mono font-medium">
                        /{cat.slug}
                      </td>
                      <td className="py-3.5 px-4">
                        {cat.parentId ? (
                          <Badge variant="primary">
                            {getParentName(cat.parentId)}
                          </Badge>
                        ) : (
                          <Badge variant="neutral">Root Node</Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-medium">
                        {new Date(cat.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            onClick={() => handleEditClick(cat)}
                            variant="ghost"
                            size="sm"
                            className="!p-1.5 rounded-full hover:text-accent-secondary"
                            title="Edit Category"
                          >
                            <Edit2 size={14} />
                          </Button>
                          <Button
                            onClick={() => handleDeleteClick(cat.id, cat.name)}
                            disabled={deleteCategoryMutation.isPending}
                            variant="ghost"
                            size="sm"
                            className="!p-1.5 rounded-full text-text-muted hover:text-accent-danger"
                            title="Delete Category"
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
