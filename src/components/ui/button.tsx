import React from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "purple" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export default function Button({
  children,
  className = "",
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  ...props
}: ButtonProps) {
  
  // Size classes mapping
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs rounded-md",
    md: "px-4 py-2.5 text-sm rounded-md",
    lg: "px-6 py-3.5 text-base rounded-lg",
  };

  // Variant classes mapping
  const variantClasses = {
    primary: "gradient-bg text-bg-primary font-bold shadow-md btn-glow hover:opacity-95 active:scale-98 focus:ring-2 focus:ring-accent-primary/50",
    secondary: "bg-bg-tertiary hover:bg-bg-input text-text-primary border border-border-color hover:border-text-secondary active:scale-98 focus:ring-2 focus:ring-text-muted/30",
    purple: "bg-accent-secondary hover:bg-accent-secondary-hover text-text-primary font-bold shadow-md hover:shadow-purple-500/20 active:scale-98 focus:ring-2 focus:ring-accent-secondary/50",
    outline: "border border-accent-primary text-accent-primary hover:bg-accent-primary/10 active:scale-98 focus:ring-2 focus:ring-accent-primary/30",
    danger: "bg-accent-danger hover:bg-accent-danger/90 text-text-primary font-bold shadow-md hover:shadow-red-500/20 active:scale-98 focus:ring-2 focus:ring-accent-danger/50",
    ghost: "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40 rounded-md",
  };

  const baseClasses = "inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none disabled:opacity-50 disabled:pointer-events-none cursor-pointer gap-2";

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 size={16} className="animate-spin text-inherit shrink-0" />}
      {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
      {children}
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}
