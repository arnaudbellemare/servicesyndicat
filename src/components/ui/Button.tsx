import type { ComponentProps } from "react";
import { Button as FrostedButton } from "frosted-ui";

type FrostedButtonProps = ComponentProps<typeof FrostedButton>;

type ButtonProps = Omit<FrostedButtonProps, "variant" | "color" | "size"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

const variantMap = {
  primary: { color: "green" as const, variant: "solid" as const },
  secondary: { color: "gray" as const, variant: "soft" as const },
  ghost: { color: "gray" as const, variant: "ghost" as const },
  danger: { color: "red" as const, variant: "solid" as const },
};

const sizeMap = { sm: "1" as const, md: "2" as const, lg: "3" as const };

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps): JSX.Element {
  const { color, variant: fuiVariant } = variantMap[variant];
  const fuiSize = sizeMap[size];
  return (
    <FrostedButton
      color={color}
      variant={fuiVariant}
      size={fuiSize}
      highContrast={variant === "primary"}
      className={className}
      {...props}
    >
      {children}
    </FrostedButton>
  );
}
