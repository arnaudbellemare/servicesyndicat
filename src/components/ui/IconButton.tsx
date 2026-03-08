import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  "aria-label": string;
  /** @deprecated Ignored, kept for API compatibility */
  variant?: string;
  /** @deprecated Ignored, kept for API compatibility */
  color?: string;
  /** @deprecated Ignored, kept for API compatibility */
  size?: string;
};

export function IconButton({ className, children, variant, color, size, ...props }: IconButtonProps): JSX.Element {
  return (
    <button type="button" className={cn("btn-icon", className)} {...props}>
      {children}
    </button>
  );
}
