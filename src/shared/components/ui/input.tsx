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
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
          {props.required && (
            <span className="text-red-500 pl-1 text-sm font-medium">*</span>
          )}
        </label>
      )}
      <input
        id={id}
        className={cn(
          "w-full px-4 py-2.5 rounded-lg text-sm",
          "bg-surface border border-border text-foreground",
          "placeholder:text-muted-foreground",
          "outline-none",
          "transition-all duration-150",
          "focus:border-accent focus:ring-2 focus:ring-accent/20",
          error
            ? "border-red-400 focus:ring-red-400/25 focus:border-red-400"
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
