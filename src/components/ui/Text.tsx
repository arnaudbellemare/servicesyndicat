import { Text as PolarisText } from "@shopify/polaris";

type TextProps = {
  as?: "span" | "p";
  color?: "gray" | "inherit";
  size?: "1" | "2" | "3";
  weight?: "regular" | "medium" | "bold";
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

const sizeToVariant = { "1": "bodySm" as const, "2": "bodyMd" as const, "3": "bodyLg" as const };
const weightToFont = { regular: "regular" as const, medium: "medium" as const, bold: "bold" as const };

export function Text({ as = "span", color, size = "2", weight, children, style, ...props }: TextProps): JSX.Element {
  return (
    <PolarisText
      as={as as "span" | "p"}
      variant={sizeToVariant[size]}
      tone={color === "gray" ? "subdued" : undefined}
      fontWeight={weight ? weightToFont[weight] : undefined}
      {...(props as Record<string, unknown>)}
      {...(style && { style })}
    >
      {children}
    </PolarisText>
  );
}
