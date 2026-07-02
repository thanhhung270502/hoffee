import { cn } from "@/shared/utils";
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
    "bg-accent text-accent-foreground font-semibold shadow-[var(--shadow-lime-sm)] " +
    "hover:bg-lime-400 hover:shadow-[var(--shadow-lime-md)] " +
    "active:scale-[0.97] active:bg-lime-300 " +
    "transition-all duration-150",
  secondary:
    "bg-surface-raised text-foreground border border-border " +
    "hover:bg-border " +
    "active:scale-[0.97] " +
    "transition-all duration-150",
  ghost:
    "bg-transparent text-foreground " +
    "hover:bg-surface-raised " +
    "active:scale-[0.97] " +
    "transition-all duration-150",
  danger:
    "bg-red-500 text-white font-semibold shadow-lg shadow-red-500/20 " +
    "hover:bg-red-600 " +
    "active:scale-[0.97] active:bg-red-700 " +
    "transition-all duration-150",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "py-1.5 px-4 text-xs rounded-full gap-1.5",
  md: "py-2.5 px-5 text-sm rounded-lg gap-2",
  lg: "py-3 px-7 text-base rounded-lg gap-2",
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
      className={cn(
        "inline-flex items-center justify-center",
        "font-semibold leading-none whitespace-nowrap select-none",
        "border border-transparent",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {loading && loadingText ? loadingText : children}
    </button>
  );
}
