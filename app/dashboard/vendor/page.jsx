"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Crown,
  Package,
  PlusCircle,
  UtensilsCrossed,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { VENDOR_NAV_ITEMS } from "@/lib/dashboard-nav";
import { StatCard, SimpleBarChart } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function VendorOverviewContent() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    let active = true;
    async function load() {
      try {
        const res = await apiFetch("/stats/vendor", { token });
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
      title="Vendor Overview"
      subtitle={`Manage ${user?.businessName || user?.name || "your pizzeria"} menu and incoming customer orders.`}
      navItems={VENDOR_NAV_ITEMS}
      user={user}
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Menu Items"
              value={stats?.totalItems ?? 0}
              icon={UtensilsCrossed}
            />
            <StatCard
              title="Active Items"
              value={stats?.activeItems ?? 0}
              subtitle={`${stats?.pendingItems ?? 0} pending review`}
              icon={Package}
              accentClass="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            />
            <StatCard
              title="Pending Orders"
              value={stats?.pendingOrders ?? 0}
              icon={Clock}
              accentClass="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
            />
            <StatCard
              title="Accepted Orders"
              value={stats?.acceptedOrders ?? 0}
              icon={CheckCircle2}
              accentClass="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            />
            <StatCard
              title="Plan"
              value={(stats?.subscriptionPlan || "free").toUpperCase()}
              subtitle={
                stats?.subscriptionPlan === "premium"
                  ? "Unlimited items"
                  : "Max 3 active items"
              }
              icon={Crown}
              accentClass="bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SimpleBarChart
              title="Menu & Order Snapshot"
              data={[
                { label: "Active Menu Items", value: stats?.activeItems ?? 0, color: "bg-emerald-500" },
                { label: "Pending Review Items", value: stats?.pendingItems ?? 0, color: "bg-amber-500" },
                { label: "Pending Orders", value: stats?.pendingOrders ?? 0, color: "bg-orange-500" },
                { label: "Accepted Orders", value: stats?.acceptedOrders ?? 0, color: "bg-primary" },
              ]}
            />

            <Card>
              <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
                <div>
                  <h3 className="text-base font-bold">Quick Actions</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add a new handcrafted pizza, review incoming orders, or upgrade
                    your subscription for unlimited listings.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/dashboard/vendor/add-item">
                    <Button>
                      <PlusCircle className="h-4 w-4" />
                      Add Menu Item
                    </Button>
                  </Link>
                  <Link href="/dashboard/vendor/orders">
                    <Button variant="outline">View Customer Orders</Button>
                  </Link>
                  {stats?.subscriptionPlan !== "premium" && (
                    <Link href="/dashboard/vendor/subscription">
                      <Button variant="accent">
                        <Crown className="h-4 w-4" />
                        Upgrade to Premium
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export default function VendorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["vendor"]}>
      <VendorOverviewContent />
    </ProtectedRoute>
  );
}
