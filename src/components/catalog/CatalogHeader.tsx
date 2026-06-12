"use client";

import React from "react";
import Button from "../ui/button";
import { SlidersHorizontal, ArrowUpDown, RefreshCw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CatalogHeaderProps {
  total: number;
  sort: string;
  setSort: (val: string) => void;
  updateUrl: (params: any) => void;
  setShowMobileFilters: (val: boolean) => void;
  refetch: () => void;
  useMock: boolean;
  length: number;
  title?: React.ReactNode;
}

export default function CatalogHeader({
  total,
  sort,
  setSort,
  updateUrl,
  setShowMobileFilters,
  refetch,
  useMock,
  length,
  title
}: CatalogHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
      <div className="text-left">
        <h1 className="text-3xl font-extrabold tracking-tight font-title text-left">
          {title || (
            <>
              Storefront <span className="gradient-text">Catalog</span>
            </>
          )}
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          {useMock 
            ? `Found ${length} high-fidelity demo items` 
            : `Found ${total || 0} active products in warehouse`}
        </p>
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
        <Button
          onClick={() => setShowMobileFilters(true)}
          variant="secondary"
          size="sm"
          leftIcon={<SlidersHorizontal size={14} />}
          className="md:hidden flex-1"
        >
          Filters
        </Button>

        {/* Shadcn Sort selector */}
        <div className="relative flex-1 sm:flex-initial min-w-[180px]">
          <Select
            value={sort}
            onValueChange={(val) => {
              if (val) {
                setSort(val);
                updateUrl({ sort: val });
              }
            }}
          >
            <SelectTrigger className="w-full bg-bg-secondary border border-border-color text-text-primary text-xs font-medium pl-3 h-10">
              <SelectValue placeholder="Sort options..." />
            </SelectTrigger>
            <SelectContent className="bg-popover border border-border-color shadow-lg rounded-lg">
              <SelectItem value="-createdAt">Newest Releases</SelectItem>
              <SelectItem value="price">Price: Low to High</SelectItem>
              <SelectItem value="-price">Price: High to Low</SelectItem>
              <SelectItem value="rating">Top Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <button
          onClick={() => refetch()}
          className="p-3 border border-border-color rounded-md bg-bg-secondary hover:bg-bg-tertiary/40 hover:text-accent-primary transition-all text-text-muted h-10 flex items-center justify-center"
          title="Refresh Catalog"
        >
          <RefreshCw size={16} />
        </button>
      </div>
    </div>
  );
}
