"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Calendar, Check, ClipboardList, MapPin, User, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ORDER_STATUS_META } from "@/lib/constants";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { VENDOR_NAV_ITEMS } from "@/lib/dashboard-nav";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function VendorOrdersContent() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiFetch("/orders/vendor", { token });
      setOrders(res.orders || []);
    } catch (err) {
      toast.error(err.message || "Failed to load customer orders.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  async function handleDecision(orderId, decision) {
    setProcessingId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/decision`, {
        method: "PATCH",
        token,
        body: { decision },
      });
      toast.success(`Order ${decision}.`);
      loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not update order.");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <DashboardShell
      title="Customer Orders"
      subtitle="Accept or reject pending pizza orders from your customers."
      navItems={VENDOR_NAV_ITEMS}
      user={user}
    >
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="p-10 text-center">
          <ClipboardList className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="text-lg font-bold">No customer orders yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Once customers order your approved items, they will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusMeta =
              ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
            return (
              <Card key={order._id}>
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold">
                          {order.item?.itemName || "Menu Item"}
                        </h3>
                        <Badge className={statusMeta.color}>
                          {statusMeta.label}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-primary" />
                          {order.customer?.name} ({order.customer?.email})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-accent" />
                          {order.deliveryDate}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          {order.deliveryAddress}
                        </span>
                      </div>
                      {order.message && (
                        <p className="rounded-xl bg-muted/50 p-2.5 text-xs text-foreground">
                          <span className="font-semibold">Customer note:</span>{" "}
                          {order.message}
                        </p>
                      )}
                    </div>

                    {order.status === "pending" && (
                      <div className="flex shrink-0 gap-2">
                        <Button
                          size="sm"
                          disabled={processingId === order._id}
                          onClick={() => handleDecision(order._id, "accepted")}
                        >
                          <Check className="h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={processingId === order._id}
                          onClick={() => handleDecision(order._id, "rejected")}
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>

                  <OrderTimeline history={order.statusHistory} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}

export default function VendorOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={["vendor"]}>
      <VendorOrdersContent />
    </ProtectedRoute>
  );
}
