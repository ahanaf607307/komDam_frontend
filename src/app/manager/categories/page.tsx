"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { api, BACKEND_URL } from "@/utils/axios";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import Input from "@/components/ui/input";
import Skeleton from "@/components/ui/skeleton";
import { Layers, Plus, X, Edit2, Trash2, FolderPlus, FolderOpen, Tag, Image as ImageIcon } from "lucide-react";

interface CategoryFormInputs {
  name: string;
  tag?: string;
  parentId?: string;
}

interface FlattenedCategory {
  id: string;
  name: string;
  parentId: string | null;
  tag?: string | null;
  imageUrl?: string | null;
  imagePath?: string | null;
  createdAt: string;
  updatedAt: string;
  depth: number;
  parentName?: string;
}

const flattenCategoryTree = (nodes: any[], depth = 0, parentName = "N/A"): FlattenedCategory[] => {
  let result: FlattenedCategory[] = [];
  for (const node of nodes) {
    result.push({
      id: node.id,
      name: node.name,
      parentId: node.parentId,
      tag: node.tag,
      imageUrl: node.imageUrl,
      imagePath: node.imagePath,
      createdAt: node.createdAt,
      updatedAt: node.updatedAt,
      depth: depth,
      parentName: parentName !== "N/A" ? parentName : (node.parent?.name || "N/A"),
    });
    if (node.children && node.children.length > 0) {
      result = result.concat(flattenCategoryTree(node.children, depth + 1, node.name));
    }
  }
  return result;
};

export default function CategoriesBuilder() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [taxonomyType, setTaxonomyType] = useState<"category" | "subcategory">("category");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // 1. Fetch Categories
  const { data: categories, isLoading } = useQuery({
    queryKey: ["manager-categories"],
    queryFn: async () => {
      const res = await api.get("/users/categories");
      return res.data.data;
    }
  });

  const flattenedCategories = categories ? flattenCategoryTree(categories) : [];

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
      tag: "",
      parentId: ""
    }
  });

  // 3. Create Category Mutation (Root Category with Tag)
  const createCategoryMutation = useMutation({
    mutationFn: async (payload: FormData) => {
      const res = await api.post("/manager/categories/category", payload, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-categories"] });
      queryClient.invalidateQueries({ queryKey: ["all-categories"] });
      toast.success("Category created successfully!");
      setShowForm(false);
      setSelectedFile(null);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create category.");
    }
  });

  // 3b. Create Subcategory Mutation (Nested Category with ParentId)
  const createSubcategoryMutation = useMutation({
    mutationFn: async (payload: { name: string; parentId: string }) => {
      const res = await api.post("/manager/categories/subcategory", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-categories"] });
      queryClient.invalidateQueries({ queryKey: ["all-categories"] });
      toast.success("Subcategory created successfully!");
      setShowForm(false);
      reset();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create subcategory.");
    }
  });

  // 4. Update Category Mutation (PATCH /manager/categories/:id)
  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: FormData }) => {
      const res = await api.patch(`/manager/categories/${id}`, payload, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["manager-categories"] });
      queryClient.invalidateQueries({ queryKey: ["all-categories"] });
      toast.success("Category updated successfully!");
      setShowForm(false);
      setEditingCategoryId(null);
      setSelectedFile(null);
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
      queryClient.invalidateQueries({ queryKey: ["all-categories"] });
      toast.success("Category deleted successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete category.");
    }
  });

  const handleEditClick = (cat: any) => {
    setEditingCategoryId(cat.id);
    setShowForm(true);
    setTaxonomyType(cat.parentId ? "subcategory" : "category");
    setValue("name", cat.name);
    setValue("tag", cat.tag || "");
    setValue("parentId", cat.parentId || "");
    setSelectedFile(null);
  };

  const onSubmit = (data: CategoryFormInputs) => {
    if (editingCategoryId) {
      const formData = new FormData();
      formData.append("name", data.name);
      if (taxonomyType === "category") {
        if (data.tag) formData.append("tag", data.tag);
        if (selectedFile) {
          formData.append("image", selectedFile);
        }
      } else {
        if (data.parentId) formData.append("parentId", data.parentId);
      }
      updateCategoryMutation.mutate({ id: editingCategoryId, payload: formData });
    } else {
      if (taxonomyType === "category") {
        const formData = new FormData();
        formData.append("name", data.name);
        if (data.tag) formData.append("tag", data.tag);
        if (selectedFile) {
          formData.append("image", selectedFile);
        }
        createCategoryMutation.mutate(formData);
      } else {
        createSubcategoryMutation.mutate({
          name: data.name,
          parentId: data.parentId || ""
        });
      }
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
            setTaxonomyType("category");
            reset();
          }}
          variant={showForm ? "secondary" : "primary"}
          size="sm"
          leftIcon={showForm ? <X size={16} /> : <Plus size={16} />}
          className="rounded-full shadow-lg"
        >
          {showForm ? "Cancel Builder" : "Create Node"}
        </Button>
      </div>

      {/* Form Card */}
      {showForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
            <FolderPlus size={18} /> {editingCategoryId 
              ? (taxonomyType === "category" ? "Edit Root Category" : "Edit Subcategory")
              : (taxonomyType === "category" ? "Create Root Category" : "Create Subcategory")
            }
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            {/* Taxonomy Type Selector (Only visible on Create) */}
            {!editingCategoryId && (
              <div className="flex gap-2 p-1 bg-bg-tertiary rounded-lg max-w-xs border border-border-color mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setTaxonomyType("category");
                    setSelectedFile(null);
                    reset({ name: "", tag: "", parentId: "" });
                  }}
                  className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md tracking-wider transition-all ${
                    taxonomyType === "category"
                      ? "bg-accent-primary text-text-primary shadow-md"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  Root Category
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTaxonomyType("subcategory");
                    setSelectedFile(null);
                    reset({ name: "", tag: "", parentId: "" });
                  }}
                  className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md tracking-wider transition-all ${
                    taxonomyType === "subcategory"
                      ? "bg-accent-primary text-text-primary shadow-md"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  Subcategory
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <Input
                label={taxonomyType === "category" ? "Category Name" : "Subcategory Name"}
                placeholder={taxonomyType === "category" ? "e.g. Mechanical Keyboards" : "e.g. Cherry MX Switches"}
                error={errors.name?.message}
                {...register("name", { required: "Name is required" })}
              />

              {taxonomyType === "category" && (
                <div className="flex flex-col gap-1.5 w-full text-left">
                  <label className="text-xs font-semibold text-text-secondary tracking-wide">
                    Category Image Thumbnail
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setSelectedFile(e.target.files[0]);
                      }
                    }}
                    className="w-full text-xs text-text-secondary file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-accent-secondary/15 file:text-accent-secondary hover:file:bg-accent-secondary/25 file:cursor-pointer cursor-pointer bg-bg-input border border-border-color rounded-md py-1.5 px-3 focus:outline-none focus:border-accent-primary"
                  />
                  {selectedFile && (
                    <Badge variant="primary" className="!text-[9px] !px-1.5 self-start mt-1">
                      {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </Badge>
                  )}
                  {editingCategoryId && !selectedFile && (() => {
                    const editingCategory = flattenedCategories.find(c => c.id === editingCategoryId);
                    return editingCategory?.imageUrl ? (
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] text-text-muted">Current Image:</span>
                        <img
                          src={editingCategory.imageUrl.startsWith("http") ? editingCategory.imageUrl : `${BACKEND_URL}${editingCategory.imageUrl}`}
                          alt="Current"
                          className="w-8 h-8 rounded object-cover border border-border-color/60"
                        />
                      </div>
                    ) : null;
                  })()}
                </div>
              )}
            </div>

            {/* Root Category Tag field */}
            {taxonomyType === "category" && (
              <Input
                label="Category Tag (Optional)"
                placeholder="e.g. keyboards-tag"
                error={errors.tag?.message}
                leftIcon={<Tag size={16} />}
                {...register("tag")}
              />
            )}

            {/* Subcategory Parent Selection field */}
            {taxonomyType === "subcategory" && (
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Select Parent Category
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-text-muted select-none pointer-events-none">
                    <Layers size={16} />
                  </span>
                  <select
                    {...register("parentId", { required: taxonomyType === "subcategory" ? "Parent category selection is required" : false })}
                    className="w-full bg-bg-input border border-border-color text-text-primary rounded-md pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer font-semibold"
                  >
                    <option value="">-- Choose Parent Category --</option>
                    {flattenedCategories
                      ?.filter((c: any) => c.id !== editingCategoryId && !c.parentId) // prevent self-loops and only select parent categories
                      .map((cat: any) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                </div>
                {errors.parentId && (
                  <p className="text-[11px] font-medium text-accent-danger tracking-wide mt-1">
                    {errors.parentId.message}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingCategoryId(null);
                  setTaxonomyType("category");
                  setSelectedFile(null);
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
                disabled={
                  createCategoryMutation.isPending || 
                  createSubcategoryMutation.isPending || 
                  updateCategoryMutation.isPending
                }
                isLoading={
                  createCategoryMutation.isPending || 
                  createSubcategoryMutation.isPending || 
                  updateCategoryMutation.isPending
                }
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
        ) : flattenedCategories.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            No taxonomy categories configured in database yet. Click "Create Node" to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Category Name</th>
                  <th className="py-3 px-4">Parent Category</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {flattenedCategories.map((cat: any) => {
                  return (
                    <tr key={cat.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td 
                        style={{ paddingLeft: `${cat.depth * 20 + 16}px` }}
                        className="py-3.5 px-4 font-bold text-text-primary flex items-center gap-2"
                      >
                        {cat.depth > 0 && <span className="text-text-muted select-none">└─ </span>}
                        {cat.imageUrl ? (
                          <img
                            src={cat.imageUrl.startsWith("http") ? cat.imageUrl : `${BACKEND_URL}${cat.imageUrl}`}
                            alt={cat.name}
                            className="w-7 h-7 rounded-md object-cover border border-border-color/60 shadow-sm flex-shrink-0"
                          />
                        ) : (
                          <Layers size={14} className="text-text-muted flex-shrink-0" />
                        )}
                        <span>{cat.name}</span>
                        {cat.tag && (
                          <Badge variant="neutral" className="ml-2 !text-[9px] !px-1.5 !py-0.5 font-bold tracking-wide">
                            Tag: {cat.tag}
                          </Badge>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {cat.parentId ? (
                          <Badge variant="primary">
                            {cat.parentName}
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
