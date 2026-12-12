"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV_ITEMS } from "@/lib/dashboard-nav";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function AdminTransactionsContent() {
  const { user, token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    let active = true;
    async function load() {
      try {
        const res = await apiFetch("/admin/transactions", { token });
        if (active) setTransactions(res.transactions || []);
      } catch (err) {
        toast.error(err.message || "Failed to load transactions.");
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
      title="Platform Transactions"
      subtitle="Read-only audit log of Stripe subscription payments."
      navItems={ADMIN_NAV_ITEMS}
      user={user}
    >
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <Card className="p-10 text-center">
          <CreditCard className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="text-lg font-bold">No transactions recorded yet</h3>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Vendor</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {transactions.map((tx) => (
                    <tr key={tx._id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold">
                          {tx.vendor?.businessName || tx.vendor?.name || "Vendor"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tx.vendor?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 capitalize">{tx.plan}</td>
                      <td className="px-4 py-3 font-bold">
                        ${Number(tx.amount).toFixed(2)}{" "}
                        <span className="uppercase text-xs text-muted-foreground">
                          {tx.currency}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={
                            tx.status === "paid"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-red-100 text-red-800 border-red-200"
                          }
                        >
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}

export default function AdminTransactionsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminTransactionsContent />
    </ProtectedRoute>
  );
}
