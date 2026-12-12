"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban, CheckCircle, Eye, Search, Users } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV_ITEMS } from "@/lib/dashboard-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function ManageUsersContent() {
  const { user, token } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter) params.set("role", roleFilter);
      const res = await apiFetch(`/admin/users?${params.toString()}`, { token });
      setUsers(res.users || []);
    } catch (err) {
      toast.error(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [token, search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  async function handleToggleBlock(targetUser) {
    try {
      await apiFetch(`/admin/users/${targetUser._id}/block`, {
        method: "PATCH",
        token,
        body: { isBlocked: !targetUser.isBlocked },
      });
      toast.success(targetUser.isBlocked ? "User unblocked." : "User blocked.");
      loadUsers();
    } catch (err) {
      toast.error(err.message || "Could not update user block status.");
    }
  }

  return (
    <DashboardShell
      title="Manage Users"
      subtitle="Search registered customers and vendors, view details, or manage access."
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
              placeholder="Search by name, email, or business..."
              className="pl-10"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm"
          >
            <option value="">All Roles</option>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <Card className="p-10 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="text-lg font-bold">No users found</h3>
        </Card>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u._id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">{u.name}</p>
                    <Badge className="capitalize">{u.role}</Badge>
                    {u.role === "vendor" && (
                      <Badge variant="accent" className="capitalize">
                        {u.subscriptionPlan || "free"}
                      </Badge>
                    )}
                    {u.isBlocked && (
                      <Badge className="bg-red-100 text-red-700 border-red-200">
                        Blocked
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {u.email}
                    {u.businessName ? ` • ${u.businessName}` : ""}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedUser(u)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </Button>
                  {u.role !== "admin" && (
                    <Button
                      variant={u.isBlocked ? "outline" : "destructive"}
                      size="sm"
                      onClick={() => handleToggleBlock(u)}
                    >
                      {u.isBlocked ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" />
                          Unblock
                        </>
                      ) : (
                        <>
                          <Ban className="h-3.5 w-3.5" />
                          Block
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="space-y-3 p-6 text-sm">
              <h3 className="text-lg font-bold">{selectedUser.name}</h3>
              <p>
                <span className="font-semibold">Email:</span> {selectedUser.email}
              </p>
              <p className="capitalize">
                <span className="font-semibold">Role:</span> {selectedUser.role}
              </p>
              {selectedUser.businessName && (
                <p>
                  <span className="font-semibold">Business:</span>{" "}
                  {selectedUser.businessName}
                </p>
              )}
              <p className="capitalize">
                <span className="font-semibold">Subscription:</span>{" "}
                {selectedUser.subscriptionPlan || "free"}
              </p>
              <p>
                <span className="font-semibold">Joined:</span>{" "}
                {new Date(selectedUser.createdAt).toLocaleString()}
              </p>
              <div className="flex justify-end pt-2">
                <Button variant="outline" onClick={() => setSelectedUser(null)}>
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}

export default function ManageUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <ManageUsersContent />
    </ProtectedRoute>
  );
}
