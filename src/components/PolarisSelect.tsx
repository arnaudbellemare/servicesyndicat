import type { ChangeEvent } from "react";
import { ChevronDown } from "lucide-react";

export type PolarisSelectOption = { value: string; label: string };

type PolarisSelectProps = {
  id?: string;
  label: string;
  value: string;
  options: PolarisSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  "aria-label"?: string;
  className?: string;
};

export function PolarisSelect({
  id,
  label,
  value,
  options,
  onChange,
  placeholder,
  helperText,
  required,
  disabled,
  "aria-label": ariaLabel,
  className = "",
}: PolarisSelectProps): JSX.Element {
  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={`polaris-form-group ${className}`.trim()}>
      <label htmlFor={id} className="polaris-form-label">
        {label}
        {required && <span className="polaris-required" aria-hidden> *</span>}
      </label>
      {helperText && (
        <p className="polaris-form-helper" id={id ? `${id}-hint` : undefined}>
          {helperText}
        </p>
      )}
      <div className="polaris-select-wrapper">
        <select
          id={id}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel ?? label}
          aria-describedby={helperText && id ? `${id}-hint` : undefined}
          className="polaris-select-input"
        >
          {placeholder && (
            <option value="">{placeholder}</option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="polaris-select-chevron" aria-hidden>
          <ChevronDown size={18} />
        </span>
      </div>
    </div>
  );
}
