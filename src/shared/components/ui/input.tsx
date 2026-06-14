import { cn } from "@/shared/utils";
import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, id, className, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-neutral-700">
          {label}
          {props.required && (
            <span className="text-red-500 pl-1 text-sm font-medium">*</span>
          )}
        </label>
      )}
      <input
        id={id}
        className={cn(
          "w-full px-4 py-2.5 rounded-full bg-surface border border-neutral-300",
          "text-foreground placeholder-muted-foreground text-sm",
          "focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500",
          "focus-visible:rounded-full  focus-visible:border-primary-500",
          "transition-all",
          error
            ? "border-red-400 dark:border-red-600 focus:ring-red-400/40 focus:border-red-400"
            : "",
          className ?? ""
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
