import { cn } from "@/shared/utils";
import type { ReactNode } from "react";

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "outline"
  | "primary"
  | "lime";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    "bg-surface-raised text-muted-foreground border border-border",
  primary:
    "bg-primary-50 dark:bg-primary-500/20 text-primary-700 dark:text-primary-100",
  lime:
    "bg-lime-100 dark:bg-lime-500/20 text-primary-800 dark:text-lime-400",
  success:
    "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
  warning:
    "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400",
  error:
    "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
  outline:
    "bg-transparent border border-current text-muted-foreground",
};

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
