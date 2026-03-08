import React from "react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

function AccordionTrigger({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

function AccordionContent({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

type AccordionItemProps = {
  value: string;
  children: ReactNode;
  className?: string;
};

export function AccordionItem({ children, className }: AccordionItemProps): JSX.Element {
  const arr = React.Children.toArray(children);
  const trigger = arr.find((c): c is React.ReactElement => React.isValidElement(c) && c.type === AccordionTrigger);
  const content = arr.find((c): c is React.ReactElement => React.isValidElement(c) && c.type === AccordionContent);
  return (
    <details className={cn("accordion-item", className)}>
      <summary className="accordion-trigger">{trigger?.props?.children}</summary>
      <div className="accordion-content">{content?.props?.children}</div>
    </details>
  );
}

export function AccordionRoot({ children, className }: { children: ReactNode; type?: string; className?: string }): JSX.Element {
  return <div className={cn("accordion-root", className)}>{children}</div>;
}

export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
};
