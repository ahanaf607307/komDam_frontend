"use client";

import React, { useState, useEffect, Suspense } from "react";
import Navbar from "../../components/layout/navbar";
import Footer from "../../components/layout/footer";
import { api } from "../../utils/axios";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";

import CatalogHeader from "../../components/catalog/CatalogHeader";
import FiltersSidebar from "../../components/catalog/FiltersSidebar";
import MobileFiltersDrawer from "../../components/catalog/MobileFiltersDrawer";
import ProductsGrid from "../../components/catalog/ProductsGrid";
import PaginationControl from "../../components/catalog/PaginationControl";

interface FlattenedCategory {
  id: string;
  name: string;
  parentId: string | null;
  depth: number;
}

const flattenCategoryTree = (nodes: any[], depth = 0): FlattenedCategory[] => {
  let result: FlattenedCategory[] = [];
  for (const node of nodes) {
    result.push({
      id: node.id,
      name: node.name,
      parentId: node.parentId,
      depth: depth,
    });
    if (node.children && node.children.length > 0) {
      result = result.concat(flattenCategoryTree(node.children, depth + 1));
    }
  }
  return result;
};

function DealsContent() {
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

  const flattenedCategories = categories ? flattenCategoryTree(categories) : [];

  // 3. Fetch products dynamically based on reactive filters, forcing hasDiscount: true
  const { data: queryResult, isLoading, refetch } = useQuery({
    queryKey: ["products-deals", search, category, minPrice, maxPrice, brand, sort, page],
    queryFn: async () => {
      const params: any = { page, limit: 12, sort, hasDiscount: "true" };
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
    router.push(`/deals?${updated.toString()}`);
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
    router.push("/deals");
  };

  const onSelectCategory = (categoryId: string) => {
    const selected = category === categoryId ? "" : categoryId;
    setCategory(selected);
    updateUrl({ category: selected });
    setShowMobileFilters(false);
  };

  // Extract products and pagination metadata
  const backendProducts = queryResult?.data || [];
  const meta = queryResult?.meta || { page: 1, limit: 12, total: 0, totalPages: 1 };

  const useMock = false;
  let displayProducts = backendProducts;

  return (
    <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-10 lg:px-16 py-8 flex-1 flex flex-col text-left">
      {/* 1. Header Toolbar */}
      <CatalogHeader
        total={meta.total}
        sort={sort}
        setSort={setSort}
        updateUrl={updateUrl}
        setShowMobileFilters={setShowMobileFilters}
        refetch={refetch}
        useMock={useMock}
        length={displayProducts.length}
        title={
          <>
            Hot <span className="gradient-text text-accent-danger">Deals & Offers</span>
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start flex-1">
        {/* 2. Desktop Filters Sidebar */}
        <FiltersSidebar
          search={search}
          setSearch={setSearch}
          handleSearchSubmit={handleSearchSubmit}
          categories={flattenedCategories}
          category={category}
          onSelectCategory={onSelectCategory}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          brand={brand}
          setBrand={setBrand}
          handleClearFilters={handleClearFilters}
          updateUrl={updateUrl}
        />

        {/* 3. Products Catalog Grid & Pagination */}
        <main className="md:col-span-3 flex flex-col justify-between h-full">
          <ProductsGrid
            isLoading={isLoading}
            displayProducts={displayProducts}
            handleClearFilters={handleClearFilters}
          />

          <PaginationControl
            page={page}
            setPage={setPage}
            updateUrl={updateUrl}
            meta={meta}
            useMock={useMock}
          />
        </main>
      </div>

      {/* 5. Mobile Slide-Over Filters Menu */}
      {showMobileFilters && (
        <MobileFiltersDrawer
          search={search}
          setSearch={setSearch}
          handleSearchSubmit={handleSearchSubmit}
          categories={flattenedCategories}
          category={category}
          onSelectCategory={onSelectCategory}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          brand={brand}
          setBrand={setBrand}
          handleClearFilters={handleClearFilters}
          setShowMobileFilters={setShowMobileFilters}
          updateUrl={updateUrl}
        />
      )}
    </div>
  );
}

export default function DealsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Suspense fallback={
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-bg-primary z-50">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-t-accent-danger border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
        </div>
      }>
        <Navbar />
        <DealsContent />
        <Footer />
      </Suspense>
    </div>
  );
}
