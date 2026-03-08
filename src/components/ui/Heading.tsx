import { Text as PolarisText } from "@shopify/polaris";

type HeadingProps = {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  size?: "3" | "4" | "5" | "6";
  id?: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

const variantMap = { "3": "headingLg", "4": "headingMd", "5": "headingSm", "6": "heading2xl" } as const;

export function Heading({ as = "h1", size = "6", id, children, style, ...props }: HeadingProps): JSX.Element {
  return (
    <PolarisText as={as} id={id} variant={variantMap[size]} fontWeight="bold" {...(props as Record<string, unknown>)} {...(style && { style })}>
      {children}
    </PolarisText>
  );
}
