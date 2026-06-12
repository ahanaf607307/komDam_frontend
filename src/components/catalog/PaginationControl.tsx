"use client";

import React from "react";
import Button from "../ui/button";

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginationControlProps {
  page: number;
  setPage: (val: number) => void;
  updateUrl: (params: any) => void;
  meta: PaginationMeta;
  useMock: boolean;
}

export default function PaginationControl({
  page,
  setPage,
  updateUrl,
  meta,
  useMock
}: PaginationControlProps) {
  if (useMock || meta.totalPages <= 1) return null;

  return (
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
  );
}
