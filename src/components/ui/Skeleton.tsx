import type { CSSProperties } from "react";

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({
  width,
  height = "1rem",
  borderRadius = "var(--radius-sm)",
  className = "",
  style,
}: SkeletonProps): JSX.Element {
  return (
    <div
      className={`skeleton-shimmer ${className}`}
      style={{ width, height, borderRadius, ...style }}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({ className = "" }: { className?: string }): JSX.Element {
  return (
    <div className={`bento-card bento-card-loading ${className}`}>
      <Skeleton width="40%" height="0.625rem" />
      <Skeleton width="60%" height="1.75rem" style={{ marginTop: "0.75rem" }} />
      <Skeleton width="80%" height="0.8125rem" style={{ marginTop: "0.5rem" }} />
    </div>
  );
}
