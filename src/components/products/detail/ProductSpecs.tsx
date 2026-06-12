"use client";

import React from "react";

interface ProductSpecsProps {
  prod: any;
}

export default function ProductSpecs({ prod }: ProductSpecsProps) {
  return (
    <div className="lg:col-span-1 space-y-4 text-left">
      <h2 className="text-xl font-bold font-title tracking-tight text-text-primary">
        Technical <span className="gradient-text">Details</span>
      </h2>
      <div className="border border-border-color rounded-xl overflow-hidden glass text-xs font-medium">
        <div className="grid grid-cols-3 p-3 border-b border-border-color">
          <span className="text-text-muted col-span-1">SKU Code</span>
          <span className="text-text-primary col-span-2 tracking-mono">{prod.sku || "N/A"}</span>
        </div>
        <div className="grid grid-cols-3 p-3 border-b border-border-color">
          <span className="text-text-muted col-span-1">Weight</span>
          <span className="text-text-primary col-span-2">{prod.weight ? `${prod.weight} ${prod.weightUnit || "kg"}` : "N/A"}</span>
        </div>
        <div className="grid grid-cols-3 p-3 border-b border-border-color">
          <span className="text-text-muted col-span-1">Dimensions</span>
          <span className="text-text-primary col-span-2">{prod.dimensions || "N/A"}</span>
        </div>
        <div className="grid grid-cols-3 p-3">
          <span className="text-text-muted col-span-1">Category</span>
          <span className="text-text-primary col-span-2 uppercase">{prod.categories?.[0]?.category?.name || prod.category || "General"}</span>
        </div>
      </div>
    </div>
  );
}
