import type { ButtonHTMLAttributes } from "react";
import { Button as PolarisButton } from "@shopify/polaris";

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "soft";
  size?: "sm" | "md" | "lg";
  children?: React.ReactNode;
  /** Icon to display to the left of the button content (Polaris Button icon prop) */
  icon?: React.ReactElement;
};

const variantMap = {
  primary: "primary" as const,
  secondary: "secondary" as const,
  ghost: "tertiary" as const,
  danger: "primary" as const,
  soft: "secondary" as const,
};

const toneMap = {
  primary: undefined,
  secondary: undefined,
  ghost: undefined,
  danger: "critical" as const,
  soft: undefined,
};

export function Button({
  variant = "primary",
  size = "md",
  children,
  icon,
  ...props
}: ButtonProps): JSX.Element {
  const sizeMap = { sm: "slim" as const, md: "medium" as const, lg: "large" as const };
  const content =
    children == null
      ? ""
      : typeof children === "string"
        ? children
        : typeof children === "number"
          ? String(children)
          : Array.isArray(children)
            ? children.map((c) => (typeof c === "string" ? c : String(c)))
            : String(children);
  return (
    <PolarisButton
      variant={variantMap[variant]}
      tone={toneMap[variant]}
      size={sizeMap[size]}
      icon={icon}
      {...(props as Record<string, unknown>)}
    >
      {content}
    </PolarisButton>
  );
}
