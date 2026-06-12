"use client";

import React from "react";
import Button from "../ui/button";
import Input from "../ui/input";
import { Search } from "lucide-react";

interface Category {
  id: string;
  name: string;
  depth?: number;
}

interface FiltersSidebarProps {
  search: string;
  setSearch: (val: string) => void;
  handleSearchSubmit: (e: React.FormEvent) => void;
  categories: Category[] | undefined;
  category: string;
  onSelectCategory: (id: string) => void;
  minPrice: string;
  setMinPrice: (val: string) => void;
  maxPrice: string;
  setMaxPrice: (val: string) => void;
  brand: string;
  setBrand: (val: string) => void;
  handleClearFilters: () => void;
  updateUrl: (params: any) => void;
}

export default function FiltersSidebar({
  search,
  setSearch,
  handleSearchSubmit,
  categories,
  category,
  onSelectCategory,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  brand,
  setBrand,
  handleClearFilters,
  updateUrl
}: FiltersSidebarProps) {
  return (
    <aside className="hidden md:flex flex-col gap-6 p-6 glass rounded-xl border border-border-color sticky top-24 max-h-[80vh] overflow-y-auto text-left">
      <div className="flex justify-between items-center pb-4 border-b border-border-color">
        <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase">Filters</h3>
        <button
          onClick={handleClearFilters}
          className="text-[10px] text-text-muted hover:text-accent-danger font-semibold uppercase tracking-wider transition-all"
        >
          Clear All
        </button>
      </div>

      {/* Text Search */}
      <form onSubmit={handleSearchSubmit} className="space-y-2">
        <span className="text-xs font-semibold text-text-secondary tracking-wide block">Search Keywords</span>
        <div className="relative">
          <input
            type="text"
            placeholder="Product, tag, brand..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="w-full bg-bg-input border border-border-color rounded-md pl-4 pr-10 py-2.5 text-xs text-text-primary focus:border-accent-primary"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent-primary transition-all">
            <Search size={14} />
          </button>
        </div>
      </form>

      {/* Category Tree */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-text-secondary tracking-wide block">Categories</span>
        <div className="flex flex-col gap-1 max-h-48 overflow-y-auto pr-1">
          {categories && categories.length > 0 ? (
            categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`w-full text-left px-3 py-2 rounded-md text-xs font-medium transition-all flex items-center ${
                  category === cat.id
                    ? "bg-accent-primary/10 text-accent-primary border-l-2 border-accent-primary pl-2.5"
                    : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40"
                }`}
                style={{ paddingLeft: cat.depth ? `${cat.depth * 12 + 12}px` : "12px" }}
              >
                {cat.depth && cat.depth > 0 ? (
                  <span className="text-text-muted mr-1.5 select-none font-mono">└─</span>
                ) : null}
                <span className="truncate">{cat.name}</span>
              </button>
            ))
          ) : (
            <p className="text-xs text-text-muted italic px-3 py-2">No categories found</p>
          )}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-text-secondary tracking-wide block">Price Boundaries ($)</span>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMinPrice(e.target.value)}
            className="!py-2 !px-3 !text-xs"
          />
          <span className="text-text-muted text-xs">-</span>
          <Input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMaxPrice(e.target.value)}
            className="!py-2 !px-3 !text-xs"
          />
        </div>
        <Button
          onClick={() => updateUrl({ minPrice, maxPrice })}
          variant="secondary"
          size="sm"
          className="w-full !text-xs !py-1.5"
        >
          Apply Bounds
        </Button>
      </div>

      {/* Brand Filter */}
      <form
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          updateUrl({ brand });
        }}
        className="space-y-2"
      >
        <span className="text-xs font-semibold text-text-secondary tracking-wide block">Brand Filter</span>
        <Input
          type="text"
          placeholder="e.g. AgroBrand"
          value={brand}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBrand(e.target.value)}
          className="!py-2.5 !px-3 !text-xs"
        />
      </form>
    </aside>
  );
}
