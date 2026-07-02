import { cn } from "@/shared/utils";
import type { SelectHTMLAttributes } from "react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  label,
  error,
  id,
  options,
  placeholder,
  className,
  ...props
}: SelectProps) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          {label}
          {props.required && (
            <span className="text-red-500 pl-1 text-sm font-medium">*</span>
          )}
        </label>
      )}
      <select
        id={id}
        className={cn(
          "w-full px-4 py-2.5 rounded-full bg-surface border border-neutral-300 dark:border-neutral-600",
          "text-foreground text-sm appearance-none",
          "focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500",
          "transition-all",
          error
            ? "border-red-400 dark:border-red-600 focus:ring-red-400/40 focus:border-red-400"
            : "",
          className ?? ""
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
