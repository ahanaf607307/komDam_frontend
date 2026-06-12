import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverGlow?: boolean;
  glass?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export default function Card({
  children,
  className = "",
  hoverGlow = true,
  glass = true,
  padding = "md",
  ...props
}: CardProps) {
  
  const paddingClasses = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  const baseClasses = `rounded-lg border border-border-color transition-all duration-300 ${
    glass ? "glass" : "bg-bg-secondary"
  } ${
    hoverGlow ? "hover:border-accent-primary/20 hover:shadow-glow hover:-translate-y-1" : ""
  }`;

  return (
    <div
      className={`${baseClasses} ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
