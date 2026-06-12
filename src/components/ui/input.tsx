import React, { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      className = "",
      id,
      type = "text",
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${Math.random().toString(36).substring(2, 11)}`;

    return (
      <div className="flex flex-col gap-1.5 w-full text-left">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold text-text-secondary tracking-wide">
            {label}
          </label>
        )}
        
        <div className="relative flex items-center w-full">
          {leftIcon && (
            <span className="absolute left-4 text-text-muted select-none pointer-events-none">
              {leftIcon}
            </span>
          )}
          
          <input
            id={inputId}
            type={type}
            ref={ref}
            className={`w-full bg-bg-input border text-text-primary rounded-md px-4 py-3 text-sm transition-all focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/20 placeholder-text-muted/60 disabled:opacity-50 disabled:pointer-events-none ${
              leftIcon ? "pl-11" : ""
            } ${rightIcon ? "pr-11" : ""} ${
              error 
                ? "border-accent-danger/80 focus:border-accent-danger focus:ring-accent-danger/20" 
                : "border-border-color hover:border-text-muted"
            } ${className}`}
            {...props}
          />

          {rightIcon && (
            <span className="absolute right-4 text-text-muted select-none">
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <p className="text-[11px] font-medium text-accent-danger tracking-wide">
            {error}
          </p>
        )}
        
        {!error && helperText && (
          <p className="text-[10px] text-text-muted leading-relaxed">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;

