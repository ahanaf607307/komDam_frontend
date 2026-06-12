"use client";

import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";

import { cn } from "@/lib/utils";

interface CustomInputProps extends React.ComponentProps<"input"> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, CustomInputProps>(
  ({ className, type, label, error, helperText, leftIcon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full text-left">
        {label && (
          <label className="text-xs font-semibold text-text-secondary tracking-wide">
            {label}
          </label>
        )}
        <div className="relative w-full">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted shrink-0 z-10 pointer-events-none">
              {leftIcon}
            </span>
          )}
          <InputPrimitive
            ref={ref}
            type={type}
            data-slot="input"
            className={cn(
              "h-10 w-full min-w-0 rounded-lg border border-border-color bg-bg-input px-3 py-2 text-sm text-text-primary transition-all outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-text-muted/60 focus-visible:border-accent-primary focus-visible:ring-2 focus-visible:ring-accent-primary/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-accent-danger",
              leftIcon && "pl-9",
              className
            )}
            {...props}
          />
        </div>
        {helperText && !error && (
          <p className="text-[10px] text-text-muted leading-relaxed font-medium">
            {helperText}
          </p>
        )}
        {error && (
          <p className="text-[10px] font-semibold text-accent-danger tracking-wide">
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
export default Input;
