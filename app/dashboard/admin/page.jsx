"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Clock,
  CreditCard,
  Store,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV_ITEMS } from "@/lib/dashboard-nav";
import { StatCard, SimpleBarChart } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function AdminOverviewContent() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    let active = true;
    async function load() {
      try {
        const res = await apiFetch("/stats/admin", { token });
        if (active) setStats(res.stats);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <DashboardShell
      title="Admin Dashboard"
      subtitle="Platform-wide oversight for users, menu approvals, and subscription transactions."
      navItems={ADMIN_NAV_ITEMS}
      user={user}
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Total Users"
              value={stats?.totalUsers ?? 0}
              icon={Users}
            />
            <StatCard
              title="Vendors"
              value={stats?.totalVendors ?? 0}
              icon={Store}
              accentClass="bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300"
            />
            <StatCard
              title="Customers"
              value={stats?.totalCustomers ?? 0}
              icon={Users}
              accentClass="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            />
            <StatCard
              title="Total Menu Items"
              value={stats?.totalMenuItems ?? 0}
              icon={UtensilsCrossed}
            />
            <StatCard
              title="Pending Items"
              value={stats?.pendingMenuItems ?? 0}
              icon={Clock}
              accentClass="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
            />
            <StatCard
              title="Transactions"
              value={stats?.totalTransactions ?? 0}
              icon={CreditCard}
              accentClass="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SimpleBarChart
              title="Platform Distribution"
              data={[
                { label: "Customers", value: stats?.totalCustomers ?? 0, color: "bg-emerald-500" },
                { label: "Vendors", value: stats?.totalVendors ?? 0, color: "bg-accent" },
                { label: "Approved Items", value: stats?.approvedMenuItems ?? 0, color: "bg-primary" },
                { label: "Pending Review Items", value: stats?.pendingMenuItems ?? 0, color: "bg-amber-500" },
              ]}
            />

            <Card>
              <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
                <div>
                  <h3 className="text-base font-bold">Moderation Shortcuts</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Review pending menu submissions, search registered accounts,
                    or inspect verified Stripe transactions.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/dashboard/admin/menu">
                    <Button>
                      <CheckSquare className="h-4 w-4" />
                      Review Menu Items
                    </Button>
                  </Link>
                  <Link href="/dashboard/admin/users">
                    <Button variant="outline">Manage Users</Button>
                  </Link>
                  <Link href="/dashboard/admin/transactions">
                    <Button variant="outline">View Transactions</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminOverviewContent />
    </ProtectedRoute>
  );
}
