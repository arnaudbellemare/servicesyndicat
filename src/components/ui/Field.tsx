import { TextField as PolarisTextField } from "@shopify/polaris";
import type { ChangeEvent } from "react";

export const Field = {
  Root: ({ children, ...props }: { children?: React.ReactNode }) => <div className="polaris-form-group" {...props}>{children}</div>,
  Label: ({ children, ...props }: { children?: React.ReactNode }) => <label className="polaris-form-label" {...props}>{children}</label>,
};

export const TextField = {
  Root: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  Input: ({ value, onChange, type = "text", ...props }: {
    value?: string;
    onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
    type?: "text" | "email" | "number" | "password" | "search" | "tel" | "url" | "date" | "datetime-local" | "month" | "time" | "week";
    placeholder?: string;
    disabled?: boolean;
  }) => (
    <PolarisTextField
      label=""
      labelHidden
      value={value ?? ""}
      onChange={(v) => onChange?.({ target: { value: v } } as ChangeEvent<HTMLInputElement>)}
      autoComplete="off"
      type={type}
      {...props}
    />
  ),
};
