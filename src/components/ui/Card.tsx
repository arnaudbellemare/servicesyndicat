import { LegacyCard } from "@shopify/polaris";
import type { ReactNode } from "react";

type CardProps = {
  variant?: "surface" | "outline";
  size?: string;
  children?: ReactNode;
  className?: string;
};

export function Card({ children, ...props }: CardProps): JSX.Element {
  return <LegacyCard {...(props as Record<string, unknown>)}>{children}</LegacyCard>;
}

export function Inset({ children, side, p, ...props }: { side?: string; p?: string; children?: ReactNode; className?: string }): JSX.Element {
  return <LegacyCard.Section {...(props as Record<string, unknown>)}>{children}</LegacyCard.Section>;
}
