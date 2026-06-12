import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "success" | "warning" | "danger" | "info" | "neutral";
  className?: string;
}

export default function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  
  const variantClasses = {
    primary: "bg-accent-primary/10 text-accent-primary border-accent-primary/30",
    secondary: "bg-accent-secondary/10 text-accent-secondary border-accent-secondary/30",
    success: "bg-accent-success/10 text-accent-success border-accent-success/30",
    warning: "bg-accent-warning/10 text-accent-warning border-accent-warning/30",
    danger: "bg-accent-danger/10 text-accent-danger border-accent-danger/30",
    info: "bg-accent-info/10 text-accent-info border-accent-info/30",
    neutral: "bg-bg-tertiary text-text-secondary border-border-color",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
