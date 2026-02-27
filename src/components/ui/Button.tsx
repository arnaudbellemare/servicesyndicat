import * as Slot from "@radix-ui/react-slot";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  asChild = false,
  className,
  children,
  ...props
}: ButtonProps): JSX.Element {
  const Component = asChild ? Slot.Root : "button";

  // Use proper CSS classes from globals.css instead of Tailwind
  const variantClass = `btn-${variant}`;
  const sizeClass = size === "lg" ? "btn-lg" : size === "sm" ? "btn-sm" : "";

  return (
    <Component
      className={cn("btn", variantClass, sizeClass, className)}
      {...props}
    >
      {children}
    </Component>
  );
}
