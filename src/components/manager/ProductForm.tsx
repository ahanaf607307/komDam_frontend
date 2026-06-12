"use client";

import React from "react";
import Card from "../ui/card";
import Button from "../ui/button";
import Input from "../ui/input";
import Badge from "../ui/badge";
import { 
  ShoppingBag, X, Box, DollarSign, Layers 
} from "lucide-react";
import { toast } from "react-hot-toast";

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

interface ProductFormProps {
  register: any;
  handleSubmit: any;
  onSubmit: (data: ProductFormInputs) => void;
  errors: any;
  categories: any[] | undefined;
  editingProductId: string | null;
  onCancel: () => void;
  fields: any[];
  append: any;
  remove: any;
  selectedFiles: FileList | null;
  setSelectedFiles: (files: FileList | null) => void;
  isPending: boolean;
  setValue: any;
  getValues: any;
}

export default function ProductForm({
  register,
  handleSubmit,
  onSubmit,
  errors,
  categories,
  editingProductId,
  onCancel,
  fields,
  append,
  remove,
  selectedFiles,
  setSelectedFiles,
  isPending,
  setValue,
  getValues
}: ProductFormProps) {
  const onInvalid = (formErrors: any) => {
    const messages: string[] = [];
    Object.keys(formErrors).forEach((key) => {
      const err = formErrors[key];
      if (err?.message) {
        messages.push(`${key}: ${err.message}`);
      } else if (Array.isArray(err)) {
        err.forEach((vErr, vIdx) => {
          if (vErr) {
            Object.keys(vErr).forEach((vKey) => {
              if (vErr[vKey]?.message) {
                messages.push(`Variant ${vIdx + 1} ${vKey}: ${vErr[vKey].message}`);
              }
            });
          }
        });
      }
    });

    if (messages.length > 0) {
      toast.error(`Please correct the following errors:\n${messages.map(m => `• ${m}`).join("\n")}`, { duration: 5000 });
    }
  };

  const [tagsList, setTagsList] = React.useState<string[]>([]);
  const [tagInputValue, setTagInputValue] = React.useState("");

  // Sync initial tags on load or when form resets / edits
  React.useEffect(() => {
    const val = getValues("tagsString");
    if (val) {
      const initialTags = val.split(",").map((t: string) => t.trim()).filter(Boolean);
      if (initialTags.join(",") !== tagsList.join(",")) {
        setTagsList(initialTags);
      }
    } else {
      if (tagsList.length > 0) {
        setTagsList([]);
      }
    }
  }, [editingProductId, getValues]);

  const addTag = (tag: string) => {
    const cleanTag = tag.trim().replace(/,/g, "");
    if (cleanTag && !tagsList.includes(cleanTag)) {
      const newTags = [...tagsList, cleanTag];
      setTagsList(newTags);
      setValue("tagsString", newTags.join(", "));
    }
    setTagInputValue("");
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tagsList.filter(t => t !== tagToRemove);
    setTagsList(newTags);
    setValue("tagsString", newTags.join(", "));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInputValue);
    } else if (e.key === "Backspace" && !tagInputValue && tagsList.length > 0) {
      removeTag(tagsList[tagsList.length - 1]);
    }
  };

  return (
    <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-4xl animate-slide-up text-left">
      <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
        <ShoppingBag size={18} /> {editingProductId ? "Edit Catalog Item" : "Create Catalog Item"}
      </h3>

      <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6 text-xs font-semibold">
        {/* Basic Info */}
        <div className={`grid grid-cols-1 ${editingProductId ? "sm:grid-cols-3" : "sm:grid-cols-2"} gap-4`}>
          <Input
            label="Product Name"
            placeholder="e.g. Mechanical Gaming Keyboard"
            error={errors.name?.message}
            {...register("name", { required: "Name is required" })}
          />

          {editingProductId ? (
            <Input
              label="Product SKU Code"
              disabled
              placeholder="e.g. MECH-KEY-001"
              error={errors.sku?.message}
              {...register("sku")}
            />
          ) : null}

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

          <div className="flex flex-col gap-1.5 w-full text-left">
            <label className="text-xs font-semibold text-text-secondary tracking-wide">
              Product Weight
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 0.85"
                className="h-10 flex-1 min-w-0 rounded-lg border border-border-color bg-bg-input px-3 py-2 text-sm text-text-primary transition-all outline-none placeholder:text-text-muted/60 focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20"
                {...register("weight")}
              />
              <select
                className="h-10 w-24 rounded-lg border border-border-color bg-bg-input px-3 py-2 text-sm text-text-primary transition-all outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 cursor-pointer font-semibold"
                {...register("weightUnit")}
              >
                <option value="kg">kg</option>
                <option value="g">g (gram)</option>
                <option value="lb">lb</option>
                <option value="oz">oz</option>
              </select>
            </div>
            {errors.weight && (
              <p className="text-[10px] font-semibold text-accent-danger tracking-wide">
                {errors.weight.message}
              </p>
            )}
          </div>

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
          <div className="flex flex-col gap-1.5 w-full text-left">
            <label className="text-xs font-semibold text-text-secondary tracking-wide">
              Product Tags
            </label>
            <div className="flex flex-wrap gap-2 items-center w-full min-h-10 rounded-lg border border-border-color bg-bg-input px-3 py-1.5 focus-within:border-accent-primary focus-within:ring-2 focus-within:ring-accent-primary/20 transition-all">
              {tagsList.map((tag, idx) => (
                <div key={idx} className="flex items-center gap-1 bg-accent-secondary/15 text-accent-secondary text-[10px] font-bold pl-2.5 pr-1.5 py-0.5 rounded-full border border-accent-secondary/25">
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:bg-accent-secondary/35 hover:text-text-primary p-0.5 rounded-full transition-all cursor-pointer"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
              <input
                type="text"
                value={tagInputValue}
                onChange={(e) => setTagInputValue(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder={tagsList.length === 0 ? "e.g. achar, organic" : "Add tag..."}
                className="flex-1 min-w-[120px] bg-transparent text-xs text-text-primary outline-none placeholder:text-text-muted/50 py-1"
              />
            </div>
            <p className="text-[10px] text-text-muted leading-relaxed">
              Type a tag and press <kbd className="px-1 py-0.5 bg-bg-tertiary border border-border-color rounded text-[9px] font-mono">Enter</kbd> or <kbd className="px-1 py-0.5 bg-bg-tertiary border border-border-color rounded text-[9px] font-mono">,</kbd> to add.
            </p>
            <input type="hidden" {...register("tagsString")} />
          </div>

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
          <div className="flex flex-col gap-1 bg-bg-input/60 border border-border-color rounded-md p-4 max-h-48 overflow-y-auto">
            {(() => {
              interface FlattenedCategory {
                id: string;
                name: string;
                parentId: string | null;
                depth: number;
              }

              const flatten = (nodes: any[], depth = 0): FlattenedCategory[] => {
                let result: FlattenedCategory[] = [];
                for (const node of nodes) {
                  result.push({
                    id: node.id,
                    name: node.name,
                    parentId: node.parentId,
                    depth,
                  });
                  if (node.children && node.children.length > 0) {
                    result = result.concat(flatten(node.children, depth + 1));
                  }
                }
                return result;
              };

              const flattened = categories ? flatten(categories) : [];

              if (flattened.length === 0) {
                return (
                  <p className="text-[10px] text-text-muted italic py-2">
                    No categories registered. Use Categories Builder to create categories first.
                  </p>
                );
              }

              return flattened.map((cat) => (
                <label
                  key={cat.id}
                  style={{ paddingLeft: `${cat.depth * 16}px` }}
                  className="flex items-center gap-2 text-text-secondary hover:text-text-primary cursor-pointer py-1 font-medium select-none text-[11px]"
                >
                  <input
                    type="checkbox"
                    value={cat.id}
                    className="w-4 h-4 rounded border-border-color text-accent-secondary bg-bg-input focus:ring-accent-secondary/20 cursor-pointer"
                    {...register("categories", {
                      onChange: (e: any) => {
                        if (e.target.checked) {
                          // Auto-select parent categories recursively
                          if (cat.parentId) {
                            const currentSelected = getValues("categories") || [];
                            const toAdd: string[] = [];

                            const selectParentsRecursively = (pId: string) => {
                              if (!currentSelected.includes(pId) && !toAdd.includes(pId)) {
                                toAdd.push(pId);
                              }
                              const parentItem = flattened.find((c) => c.id === pId);
                              if (parentItem && parentItem.parentId) {
                                selectParentsRecursively(parentItem.parentId);
                              }
                            };

                            selectParentsRecursively(cat.parentId);
                            if (toAdd.length > 0) {
                              setValue("categories", [...currentSelected, ...toAdd]);
                            }
                          }
                        }
                      }
                    })}
                  />
                  {cat.depth > 0 && <span className="text-text-muted select-none mr-0.5">└─</span>}
                  <span className={cat.depth === 0 ? "font-bold text-text-primary" : "text-text-secondary"}>
                    {cat.name}
                  </span>
                </label>
              ));
            })()}
          </div>
        </div>

        {/* Variants Subform - Show only on Create */}
        {!editingProductId && (
          <div className="border-t border-border-color/60 pt-6 space-y-4">
            <div className="flex justify-between items-start sm:items-center gap-4">
              <div>
                <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-2">
                  <Box size={16} className="text-accent-secondary" /> Product Variants configuration
                </h4>
                <p className="text-[10px] text-text-muted mt-1 leading-relaxed max-w-xl">
                  Configure specific product attributes like size, color, or material. Leave empty to create a standard, single-variant catalog item.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => append({ name: "", sku: "", price: 0, stock: 0, lowStockThreshold: 5 })}
                variant="secondary"
                size="sm"
                className="rounded-full shrink-0"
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
                        label="Variant Name"
                        placeholder="e.g. Red Switches"
                        error={errors.variants?.[idx]?.name?.message}
                        {...register(`variants.${idx}.name` as const, { required: "Name required" })}
                      />
                    </div>

                    <div>
                      <Input
                        label="Variant SKU (optional)"
                        placeholder="Auto-generated if blank"
                        error={errors.variants?.[idx]?.sku?.message}
                        {...register(`variants.${idx}.sku` as const)}
                      />
                    </div>

                    <div>
                      <Input
                        label="Price ($)"
                        type="number"
                        step="0.01"
                        placeholder="e.g. 15.00"
                        error={errors.variants?.[idx]?.price?.message}
                        {...register(`variants.${idx}.price` as const, { required: "Price required", valueAsNumber: true, min: { value: 0.01, message: "Must be > 0" } })}
                      />
                    </div>

                    <div>
                      <Input
                        label="Stock Qty"
                        type="number"
                        placeholder="e.g. 100"
                        error={errors.variants?.[idx]?.stock?.message}
                        {...register(`variants.${idx}.stock` as const, { required: "Stock required", valueAsNumber: true, min: { value: 0, message: "Min is 0" } })}
                      />
                    </div>

                    <div>
                      <Input
                        label="Low Warning"
                        type="number"
                        placeholder="e.g. 5"
                        error={errors.variants?.[idx]?.lowStockThreshold?.message}
                        {...register(`variants.${idx}.lowStockThreshold` as const, { required: "Threshold required", valueAsNumber: true, min: { value: 0, message: "Min is 0" } })}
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
            onClick={onCancel}
            variant="secondary"
            size="sm"
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            isLoading={isPending}
            variant="primary"
            size="sm"
            className="rounded-full font-bold shadow-lg"
          >
            {editingProductId ? "Update Product Properties" : "Deploy Product"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
