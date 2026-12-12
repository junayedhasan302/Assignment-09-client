"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Check, Power, Search, Trash2, UtensilsCrossed, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { MENU_STATUS_META } from "@/lib/constants";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV_ITEMS } from "@/lib/dashboard-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function ManageMenuContent() {
  const { user, token } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const loadItems = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await apiFetch(`/admin/menu?${params.toString()}`, { token });
      setItems(res.items || []);
    } catch (err) {
      toast.error(err.message || "Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  }, [token, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadItems();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadItems]);

  async function handleStatusChange(itemId, status) {
    try {
      await apiFetch(`/admin/menu/${itemId}/status`, {
        method: "PATCH",
        token,
        body: { status },
      });
      toast.success(`Item marked as ${status}.`);
      loadItems();
    } catch (err) {
      toast.error(err.message || "Status update failed.");
    }
  }

  async function handleDelete(itemId) {
    try {
      await apiFetch(`/admin/menu/${itemId}`, {
        method: "DELETE",
        token,
      });
      toast.success("Item deleted.");
      loadItems();
    } catch (err) {
      toast.error(err.message || "Delete failed.");
    }
  }

  return (
    <DashboardShell
      title="Manage Menu Items"
      subtitle="Approve pending vendor submissions, reject inappropriate items, or manage published status."
      navItems={ADMIN_NAV_ITEMS}
      user={user}
    >
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item name or location..."
              className="pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved &amp; Active</option>
            <option value="rejected">Rejected</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center">
          <UtensilsCrossed className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="text-lg font-bold">No menu items match your filters</h3>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const meta = MENU_STATUS_META[item.status] || MENU_STATUS_META.pending;
            return (
              <Card key={item._id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <Image
                      src={item.images?.[0]}
                      alt={item.itemName}
                      width={80}
                      height={64}
                      unoptimized
                      className="h-16 w-20 shrink-0 rounded-xl object-cover bg-muted"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold">{item.itemName}</h3>
                        <Badge className={meta.color}>{meta.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.category} • ${Number(item.price).toFixed(2)} •{" "}
                        {item.vendor?.businessName || item.vendor?.name || "Vendor"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {item.status !== "approved" && (
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(item._id, "approved")}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                    )}
                    {item.status === "pending" && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleStatusChange(item._id, "rejected")}
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    )}
                    {item.status === "approved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(item._id, "inactive")}
                      >
                        <Power className="h-3.5 w-3.5" />
                        Deactivate
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(item._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}

export default function ManageMenuPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageMenuContent />
    </ProtectedRoute>
  );
}
