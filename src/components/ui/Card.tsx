import type { ComponentProps } from "react";
import { Card as FrostedCard } from "frosted-ui";

type CardProps = ComponentProps<typeof FrostedCard>;

export function Card({ variant = "surface", size = "1", className, ...props }: CardProps): JSX.Element {
  return <FrostedCard variant={variant} size={size} className={className} {...props} />;
}
