import React from "react";

interface SkeletonProps {
  className?: string;
  circle?: boolean;
}

export default function Skeleton({
  className = "",
  circle = false,
}: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-bg-tertiary ${
        circle ? "rounded-full" : "rounded-md"
      } ${className}`}
    />
  );
}
