import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent hover:bg-primary-500 dark:hover:bg-primary-500 active:bg-primary-500 text-accent-foreground shadow-lg shadow-primary-500/20",
  secondary:
    "bg-surface hover:bg-neutral-100 dark:hover:bg-neutral-700 active:bg-neutral-300 dark:active:bg-neutral-700 text-foreground border border-border",
  ghost:
    "bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-700 active:bg-neutral-300 dark:active:bg-neutral-700 text-foreground",
  danger:
    "bg-red-500 hover:bg-red-600 active:bg-red-700 text-white shadow-lg shadow-red-500/20",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "py-1.5 px-3 text-xs rounded-full",
  md: "py-2.5 px-4 text-sm rounded-full",
  lg: "py-3 px-6 text-base rounded-full",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={[
        "w-full font-semibold transition-all duration-200",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        className ?? "",
      ]
        .join(" ")
        .trim()}
      {...props}
    >
      {loading && loadingText ? loadingText : children}
    </button>
  );
}
