import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[var(--bg)] text-[var(--muted)]",
        secondary: "border-transparent bg-[var(--accent-muted)] text-[var(--accent)]",
        warning: "border-transparent bg-[var(--warning-muted)] text-[var(--warning)]",
        destructive: "border-transparent bg-[var(--danger-muted)] text-[var(--danger)]",
        success: "border-transparent bg-[var(--accent-muted)] text-[var(--accent)]",
        outline: "border border-[var(--border)] text-[var(--ink)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function ShadcnBadge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { ShadcnBadge, badgeVariants };
