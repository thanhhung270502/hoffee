import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, id, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground/80">
          {label}
        </label>
      )}
      <input
        id={id}
        className={[
          "w-full px-4 py-2.5 rounded-xl bg-surface border border-border",
          "text-foreground placeholder-muted-foreground text-sm",
          "focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60",
          "transition-all",
          error ? "border-red-400 dark:border-red-600 focus:ring-red-400/40 focus:border-red-400" : "",
          className ?? "",
        ]
          .join(" ")
          .trim()}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
