import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className, ...props }: CardProps): JSX.Element {
  return (
    <div
      className={cn("card", className)}
      {...props}
    >
      {children}
    </div>
  );
}
