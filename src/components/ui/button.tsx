"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 cursor-pointer gap-2",
  {
    variants: {
      variant: {
        primary: "gradient-bg text-bg-primary font-bold shadow-md btn-glow hover:opacity-95 active:scale-98 focus:ring-2 focus:ring-accent-primary/50",
        secondary: "bg-bg-tertiary hover:bg-bg-input text-text-primary border border-border-color hover:border-text-secondary active:scale-98 focus:ring-2 focus:ring-text-muted/30",
        purple: "bg-accent-secondary hover:bg-accent-secondary-hover text-text-primary font-bold shadow-md hover:shadow-purple-500/20 active:scale-98 focus:ring-2 focus:ring-accent-secondary/50",
        outline: "border border-accent-primary text-accent-primary hover:bg-accent-primary/10 active:scale-98 focus:ring-2 focus:ring-accent-primary/30",
        danger: "bg-accent-danger hover:bg-accent-danger/90 text-text-primary font-bold shadow-md hover:shadow-red-500/20 active:scale-98 focus:ring-2 focus:ring-accent-danger/50",
        ghost: "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40 rounded-md",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-md",
        md: "h-10 px-4 py-2.5 text-sm rounded-md",
        lg: "h-12 px-6 py-3.5 text-base rounded-lg",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

interface CustomButtonProps extends ButtonPrimitive.Props, VariantProps<typeof buttonVariants> {}

function Button({
  className,
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  disabled,
  ...props
}: CustomButtonProps & {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}) {
  return (
    <ButtonPrimitive
      disabled={disabled || isLoading}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {isLoading && <Loader2 size={16} className="animate-spin text-inherit shrink-0" />}
      {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
      {children}
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
export default Button;
