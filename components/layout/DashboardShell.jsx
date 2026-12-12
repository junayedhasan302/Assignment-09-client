"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function DashboardShell({ title, subtitle, navItems, user, children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Mobile sidebar toggle */}
      <div className="fixed bottom-4 right-4 z-40 lg:hidden">
        <Button
          size="icon"
          className="h-12 w-12 rounded-full shadow-lg"
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-label="Toggle dashboard navigation"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-64 shrink-0 border-r border-border bg-card p-5 transition-transform duration-200 lg:static lg:block lg:rounded-2xl lg:border lg:shadow-sm lg:translate-x-0",
          sidebarOpen ? "translate-x-0 pt-20 lg:pt-5" : "-translate-x-full"
        )}
      >
        {/* User summary */}
        <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
          {user?.image ? (
            <Image
              src={user.image}
              alt={user.name || "User"}
              width={40}
              height={40}
              unoptimized
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <User className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user?.name || "User"}</p>
            <p className="truncate text-xs capitalize text-muted-foreground">
              {user?.role || "member"}
              {user?.role === "vendor" && user?.subscriptionPlan
                ? ` • ${user.subscriptionPlan}`
                : ""}
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/80 hover:bg-muted hover:text-foreground"
                )}
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 space-y-6">
        {(title || subtitle) && (
          <div className="border-b border-border pb-4">
            {title && <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>}
            {subtitle && (
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
