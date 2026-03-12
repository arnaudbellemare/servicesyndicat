import type { ReactNode, CSSProperties } from "react";

interface BentoGridProps {
  children: ReactNode;
  className?: string;
}

export function BentoGrid({ children, className = "" }: BentoGridProps): JSX.Element {
  return (
    <div className={`bento-grid ${className}`}>
      {children}
    </div>
  );
}

interface BentoCardProps {
  children: ReactNode;
  span?: 1 | 2;
  accent?: "finance" | "requests" | "alerts" | "tenant" | "meetings" | "docs" | "communications";
  href?: string;
  onClick?: () => void;
  className?: string;
  delay?: number;
}

export function BentoCard({
  children,
  span = 1,
  accent,
  href,
  onClick,
  className = "",
  delay = 0,
}: BentoCardProps): JSX.Element {
  const style: CSSProperties = {
    "--bento-delay": `${delay}ms`,
  } as CSSProperties;

  const classes = [
    "bento-card",
    span === 2 ? "bento-span-2" : "",
    accent ? `bento-accent-${accent}` : "",
    (href || onClick) ? "bento-interactive" : "",
    className,
  ].filter(Boolean).join(" ");

  if (href) {
    return (
      <a href={href} className={classes} style={style}>
        {children}
      </a>
    );
  }

  if (onClick) {
    return (
      <button type="button" className={classes} style={style} onClick={onClick}>
        {children}
      </button>
    );
  }

  return (
    <div className={classes} style={style}>
      {children}
    </div>
  );
}

export function BentoCardHeader({ children, className = "" }: { children: ReactNode; className?: string }): JSX.Element {
  return <div className={`bento-card-header ${className}`}>{children}</div>;
}

export function BentoCardTitle({ children }: { children: ReactNode }): JSX.Element {
  return <span className="bento-card-title">{children}</span>;
}

export function BentoCardValue({ children, className = "" }: { children: ReactNode; className?: string }): JSX.Element {
  return <span className={`bento-card-value ${className}`}>{children}</span>;
}

export function BentoCardBody({ children }: { children: ReactNode }): JSX.Element {
  return <div className="bento-card-body">{children}</div>;
}

export function BentoCardFooter({ children }: { children: ReactNode }): JSX.Element {
  return <div className="bento-card-footer">{children}</div>;
}
