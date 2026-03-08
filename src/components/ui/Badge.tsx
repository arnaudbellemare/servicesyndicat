import { Badge as PolarisBadge } from "@shopify/polaris";

type BadgeColor = "blue" | "amber" | "green" | "red" | "gray";
type BadgeProps = {
  color?: BadgeColor;
  variant?: "soft" | "solid";
  size?: "1" | "2";
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

const toneMap: Record<BadgeColor, "info" | "attention" | "success" | "critical" | undefined> = {
  blue: "info",
  amber: "attention",
  green: "success",
  red: "critical",
  gray: undefined,
};

const sizeMap = { "1": "small" as const, "2": "medium" as const };

export function Badge({ color = "gray", size, children, style, ...props }: BadgeProps): JSX.Element {
  const polarisSize = size ? sizeMap[size] : undefined;
  return (
    <span style={style}>
      <PolarisBadge tone={toneMap[color]} size={polarisSize} {...props}>
        {children != null ? String(children) : ""}
      </PolarisBadge>
    </span>
  );
}
