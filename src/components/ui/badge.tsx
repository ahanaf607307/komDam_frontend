"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
  {
    variants: {
      variant: {
        primary: "bg-accent-primary/10 text-accent-primary border-accent-primary/20",
        secondary: "bg-accent-secondary/15 text-accent-secondary border-accent-secondary/20",
        success: "bg-accent-success/15 text-accent-success border-accent-success/20",
        warning: "bg-accent-warning/15 text-accent-warning border-accent-warning/20",
        danger: "bg-accent-danger/10 text-accent-danger border-accent-danger/20",
        info: "bg-accent-info/10 text-accent-info border-accent-info/20",
        neutral: "bg-bg-tertiary text-text-secondary border-border-color",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

interface BadgeProps extends useRender.ComponentProps<"span">, VariantProps<typeof badgeVariants> {}

function Badge({
  className,
  variant = "neutral",
  render,
  ...props
}: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
export default Badge;;
