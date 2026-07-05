"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/utils";
import { Typography } from "@/shared/components/ui";
import { logout } from "@/app/actions/auth";
import type { ReactNode } from "react";

const navItems = [
  { label: "Products", href: "/admin/products" },
  { label: "Categories", href: "/admin/categories" },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-border bg-surface flex flex-col">
        <div className="px-6 py-5 border-b border-border">
          <Typography variant="h5" color="primary" className="font-bold">
            Hoffee Admin
          </Typography>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-2 rounded-xl text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-100 dark:bg-primary-900/30 text-primary-500 dark:text-primary-300"
                    : "text-muted-foreground hover:bg-neutral-100 dark:hover:bg-neutral-700 hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-3 py-4 border-t border-border">
          <form action={logout}>
            <button
              id="admin-logout-btn"
              type="submit"
              className="w-full flex items-center px-3 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-neutral-100 dark:hover:bg-neutral-700 hover:text-foreground transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
