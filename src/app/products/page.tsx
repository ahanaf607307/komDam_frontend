"use client";

import React, { useState, useEffect, Suspense } from "react";
import Navbar from "../../components/layout/navbar";
import Footer from "../../components/layout/footer";
import Card from "../../components/ui/card";
import Button from "../../components/ui/button";
import Badge from "../../components/ui/badge";
import Input from "../../components/ui/input";
import Skeleton from "../../components/ui/skeleton";
import { api, BACKEND_URL } from "../../utils/axios";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, ArrowUpDown, RefreshCw, Star, ShoppingBag, X } from "lucide-react";

// Catalog main contents

function CatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 1. Sync filter states with URL or defaults
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "-createdAt");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync state if URL changes directly
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "");
    setMinPrice(searchParams.get("minPrice") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setBrand(searchParams.get("brand") || "");
    setSort(searchParams.get("sort") || "-createdAt");
    setPage(Number(searchParams.get("page")) || 1);
  }, [searchParams]);

  // 2. Fetch categories tree for filter selection
  const { data: categories } = useQuery({
    queryKey: ["categories-tree"],
    queryFn: async () => {
      const res = await api.get("/users/categories");
      return res.data.data;
    }
  });

  // 3. Fetch products dynamically based on reactive filters
  const { data: queryResult, isLoading, refetch } = useQuery({
    queryKey: ["products-catalog", search, category, minPrice, maxPrice, brand, sort, page],
    queryFn: async () => {
      const params: any = { page, limit: 12, sort };
      if (search) params.search = search;
      if (category) params.category = category;
      if (minPrice) params.minPrice = Number(minPrice);
      if (maxPrice) params.maxPrice = Number(maxPrice);
      if (brand) params.brand = brand;

      const res = await api.get("/users/products", { params });
      return res.data;
    }
  });

  // Update URL parameters
  const updateUrl = (newParams: any) => {
    const updated = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === undefined || val === null || val === "") {
        updated.delete(key);
      } else {
        updated.set(key, String(val));
      }
    });
    // Reset to page 1 if sorting or filtering changed
    if (!newParams.page) {
      updated.set("page", "1");
      setPage(1);
    }
    router.push(`/products?${updated.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl({ search });
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setBrand("");
    setSort("-createdAt");
    setPage(1);
    router.push("/products");
  };

  // Extract products and pagination metadata
  const backendProducts = queryResult?.data || [];
  const meta = queryResult?.meta || { page: 1, limit: 12, total: 0, totalPages: 1 };

  // Fallback: Filter mock products locally if backend results are empty
  const useMock = false;
  let displayProducts = backendProducts;

  // Render Category filter options (handles tree hierarchy flattening)
  const renderCategoriesList = (list: any[]) => {
    if (!list) return null;
    return list.map((cat) => (
      <button
        key={cat.id}
        onClick={() => {
          const selected = category === cat.slug ? "" : cat.slug;
          setCategory(selected);
          updateUrl({ category: selected });
          setShowMobileFilters(false);
        }}
        className={`w-full text-left px-3 py-2 rounded-md text-xs font-medium transition-all ${
          category === cat.slug
            ? "bg-accent-primary/10 text-accent-primary border-l-2 border-accent-primary pl-2.5"
            : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40"
        }`}
      >
        {cat.name}
      </button>
    ));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1 flex flex-col">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight font-title text-left">
            Storefront <span className="gradient-text">Catalog</span>
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {useMock 
              ? `Found ${displayProducts.length} high-fidelity demo items` 
              : `Found ${meta.total || 0} active products in warehouse`}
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

          {/* Sort selector */}
          <div className="relative flex-1 sm:flex-initial">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted select-none pointer-events-none">
              <ArrowUpDown size={14} />
            </span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                updateUrl({ sort: e.target.value });
              }}
              className="bg-bg-secondary border border-border-color hover:border-text-secondary text-text-primary rounded-md pl-9 pr-8 py-2 text-xs font-medium focus:outline-none focus:border-accent-primary cursor-pointer w-full"
            >
              <option value="-createdAt">Newest Releases</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <button
            onClick={() => refetch()}
            className="p-2 border border-border-color rounded-md hover:bg-bg-tertiary/40 hover:text-accent-primary transition-all text-text-muted"
            title="Refresh Catalog"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start flex-1">
        {/* 2. Desktop Filters Sidebar */}
        <aside className="hidden md:flex flex-col gap-6 p-6 glass rounded-xl border border-border-color sticky top-24 max-h-[80vh] overflow-y-auto">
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
                onChange={(e) => setSearch(e.target.value)}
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
                renderCategoriesList(categories)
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
                onChange={(e) => setMinPrice(e.target.value)}
                className="!py-2 !px-3 !text-xs"
              />
              <span className="text-text-muted text-xs">-</span>
              <Input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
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
            onSubmit={(e) => {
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
              onChange={(e) => setBrand(e.target.value)}
              className="!py-2.5 !px-3 !text-xs"
            />
          </form>
        </aside>

        {/* 3. Products Catalog Grid */}
        <main className="md:col-span-3 flex flex-col justify-between h-full">
          {/* Loading Skeletons */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} hoverGlow={false} padding="none" className="overflow-hidden">
                  <Skeleton className="h-44 w-full" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                </Card>
              ))}
            </div>
          ) : displayProducts.length === 0 ? (
            /* Empty State */
            <div className="glass border border-border-color rounded-xl p-12 text-center flex flex-col items-center justify-center my-6">
              <div className="w-16 h-16 rounded-full bg-bg-tertiary flex items-center justify-center text-text-muted mb-4 border border-border-color">
                <Search size={28} />
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-2 font-title">No Products Found</h3>
              <p className="text-xs text-text-secondary mb-6 max-w-sm leading-relaxed">
                We couldn't find any products matching your search criteria. Try modifying your filters or search keywords.
              </p>
              <Button onClick={handleClearFilters} variant="primary" size="sm" className="rounded-full">
                Reset All Filters
              </Button>
            </div>
          ) : (
            /* Products Grid list */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayProducts.map((prod: any) => {
                const discount = prod.discount || null;
                const hasDiscount = !!discount;
                const currentPrice = hasDiscount ? discount.price : prod.basePrice;
                const rating = prod.rating || 0.0;
                
                // Extract clean image URL
                const imageSource = prod.images && prod.images.length > 0
                  ? (prod.images[0].url.startsWith("http") ? prod.images[0].url : `${BACKEND_URL}${prod.images[0].url}`)
                  : (prod.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop");

                return (
                  <Card
                    key={prod.id}
                    onClick={() => router.push(`/products/${prod.id}`)}
                    className="overflow-hidden cursor-pointer flex flex-col text-left h-full group"
                  >
                    {/* Image slot */}
                    <div className="h-44 relative overflow-hidden bg-bg-tertiary border-b border-border-color shrink-0">
                      <img
                        src={imageSource}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-103 transition-all duration-350"
                      />
                      {hasDiscount && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="danger">-{discount.percentage}% OFF</Badge>
                        </div>
                      )}
                      {prod.id.startsWith("mock") && (
                        <div className="absolute top-3 right-3">
                          <Badge variant="primary" className="backdrop-blur-sm bg-bg-primary/60">Demo</Badge>
                        </div>
                      )}
                    </div>

                    {/* Content slot */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        {/* Rating & Brand */}
                        <div className="flex items-center justify-between text-[10px] text-text-muted font-semibold uppercase tracking-wider mb-2">
                          <span>{prod.brand || "Brand"}</span>
                          <div className="flex items-center gap-0.5 text-accent-warning">
                            <Star size={10} className="fill-accent-warning" /> {rating > 0 ? rating.toFixed(1) : "New"}
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="font-semibold text-text-primary text-sm tracking-tight mb-2 group-hover:text-accent-primary transition-all font-title line-clamp-1">
                          {prod.name}
                        </h3>

                        {/* Description */}
                        <p className="text-[11px] text-text-secondary leading-relaxed line-clamp-2 mb-4">
                          {prod.description}
                        </p>
                      </div>

                      {/* Pricing block */}
                      <div className="flex items-center justify-between border-t border-border-color/60 pt-3 mt-auto shrink-0">
                        <div>
                          <span className="text-[9px] text-text-muted font-semibold uppercase tracking-widest block font-body">komDam price</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-base font-extrabold text-accent-primary font-title">
                              ${currentPrice.toFixed(2)}
                            </span>
                            {hasDiscount && (
                              <span className="text-[10px] text-text-muted line-through">
                                ${prod.basePrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="w-8 h-8 rounded-full bg-accent-secondary/15 text-accent-secondary border border-accent-secondary/20 flex items-center justify-center group-hover:bg-accent-secondary group-hover:text-text-primary transition-all duration-300 shadow-sm">
                          <ShoppingBag size={14} />
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* 4. Pagination (Only for real backend products) */}
          {!useMock && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12 pt-6 border-t border-border-color/60">
              <Button
                disabled={page <= 1}
                onClick={() => {
                  setPage(page - 1);
                  updateUrl({ page: page - 1 });
                }}
                variant="secondary"
                size="sm"
              >
                Previous
              </Button>
              
              <span className="text-xs text-text-secondary px-3 font-semibold font-title">
                Page {meta.page} of {meta.totalPages}
              </span>

              <Button
                disabled={page >= meta.totalPages}
                onClick={() => {
                  setPage(page + 1);
                  updateUrl({ page: page + 1 });
                }}
                variant="secondary"
                size="sm"
              >
                Next
              </Button>
            </div>
          )}
        </main>
      </div>

      {/* 5. Mobile Slide-Over Filters Menu */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden">
          {/* Backdrop mask */}
          <div
            onClick={() => setShowMobileFilters(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />
          
          {/* Drawer sheet panel */}
          <div className="relative w-80 glass max-h-screen bg-bg-secondary p-6 overflow-y-auto flex flex-col gap-6 animate-slide-up border-l border-border-color">
            <div className="flex justify-between items-center pb-4 border-b border-border-color">
              <h3 className="font-bold text-sm tracking-wide font-title text-text-primary uppercase">Filters</h3>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-1.5 text-text-muted hover:text-text-primary hover:bg-bg-tertiary/40 rounded-full transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mobile Text Search */}
            <form onSubmit={handleSearchSubmit} className="space-y-2">
              <span className="text-xs font-semibold text-text-secondary tracking-wide block">Search Keywords</span>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search keywords..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-bg-input border border-border-color rounded-md pl-4 pr-10 py-2.5 text-xs text-text-primary focus:border-accent-primary"
                />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
                  <Search size={14} />
                </button>
              </div>
            </form>

            {/* Mobile Category Tree */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-text-secondary tracking-wide block">Categories</span>
              <div className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1">
                {categories && categories.length > 0 ? (
                  renderCategoriesList(categories)
                ) : (
                  <p className="text-xs text-text-muted italic px-3 py-2">No categories found</p>
                )}
              </div>
            </div>

            {/* Mobile Price Range */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-text-secondary tracking-wide block">Price Boundaries ($)</span>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="!py-2 !px-3 !text-xs"
                />
                <span className="text-text-muted text-xs">-</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="!py-2 !px-3 !text-xs"
                />
              </div>
              <Button
                onClick={() => {
                  updateUrl({ minPrice, maxPrice });
                  setShowMobileFilters(false);
                }}
                variant="secondary"
                size="sm"
                className="w-full !text-xs !py-1.5"
              >
                Apply Bounds
              </Button>
            </div>

            {/* Mobile Brand Filter */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateUrl({ brand });
                setShowMobileFilters(false);
              }}
              className="space-y-2"
            >
              <span className="text-xs font-semibold text-text-secondary tracking-wide block">Brand Filter</span>
              <Input
                type="text"
                placeholder="e.g. AgroBrand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="!py-2.5 !px-3 !text-xs"
              />
            </form>

            {/* Mobile Actions Clear */}
            <Button
              onClick={() => {
                handleClearFilters();
                setShowMobileFilters(false);
              }}
              variant="danger"
              size="sm"
              className="w-full mt-4 font-bold"
            >
              Clear All Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Catalog() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Suspense fallback={
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-bg-primary z-50">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-t-accent-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
        </div>
      }>
        <Navbar />
        <CatalogContent />
        <Footer />
      </Suspense>
    </div>
  );
}
