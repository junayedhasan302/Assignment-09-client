"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ORDER_STATUS_META } from "@/lib/constants";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CUSTOMER_NAV_ITEMS } from "@/lib/dashboard-nav";
import { StatCard, SimpleBarChart } from "@/components/dashboard/StatCard";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function CustomerDashboardContent() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [statsRes, ordersRes] = await Promise.all([
        apiFetch("/stats/customer", { token }),
        apiFetch("/orders/customer", { token }),
      ]);
      setStats(statsRes.stats);
      setOrders(ordersRes.orders || []);
    } catch (err) {
      toast.error(err.message || "Failed to load customer dashboard.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleCancelOrder(orderId) {
    setCancellingId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/cancel`, {
        method: "PATCH",
        token,
      });
      toast.success("Order cancelled.");
      setSelectedOrder(null);
      loadData();
    } catch (err) {
      toast.error(err.message || "Could not cancel order.");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <DashboardShell
      title="Customer Dashboard"
      subtitle="Track your pizza orders, view status timelines, or cancel pending requests."
      navItems={CUSTOMER_NAV_ITEMS}
      user={user}
    >
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Orders"
              value={stats?.totalOrders ?? 0}
              icon={ShoppingBag}
            />
            <StatCard
              title="Pending"
              value={stats?.pendingOrders ?? 0}
              icon={Clock}
              accentClass="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
            />
            <StatCard
              title="Accepted"
              value={stats?.acceptedOrders ?? 0}
              icon={CheckCircle2}
              accentClass="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            />
            <StatCard
              title="Rejected"
              value={stats?.rejectedOrders ?? 0}
              icon={XCircle}
              accentClass="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
            />
          </div>

          <SimpleBarChart
            title="Order Status Overview"
            data={[
              { label: "Pending", value: stats?.pendingOrders ?? 0, color: "bg-amber-500" },
              { label: "Accepted", value: stats?.acceptedOrders ?? 0, color: "bg-emerald-500" },
              { label: "Rejected", value: stats?.rejectedOrders ?? 0, color: "bg-red-500" },
              { label: "Cancelled", value: stats?.cancelledOrders ?? 0, color: "bg-muted-foreground" },
            ]}
          />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">My Orders</h2>
              <Link href="/menu">
                <Button size="sm">Order More Pizza</Button>
              </Link>
            </div>

            {orders.length === 0 ? (
              <Card className="p-10 text-center">
                <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
                <h3 className="text-lg font-bold">No orders yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Explore our menu and place your first pizza order!
                </p>
                <Link href="/menu" className="mt-4 inline-block">
                  <Button>Browse Menu</Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const statusMeta =
                    ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                  return (
                    <Card key={order._id}>
                      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <Image
                            src={
                              order.item?.images?.[0] ||
                              "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80"
                            }
                            alt={order.item?.itemName || "Pizza"}
                            width={96}
                            height={80}
                            unoptimized
                            className="h-20 w-24 shrink-0 rounded-xl object-cover bg-muted"
                          />
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold">
                                {order.item?.itemName || "Menu Item"}
                              </h3>
                              <Badge className={statusMeta.color}>
                                {statusMeta.label}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Vendor:{" "}
                              <span className="font-medium text-foreground">
                                {order.vendor?.businessName ||
                                  order.vendor?.name ||
                                  "Pizzeria"}
                              </span>{" "}
                              • Requested{" "}
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-primary" />
                                {order.deliveryDate}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-accent" />
                                {order.deliveryAddress}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </Button>
                          {order.status === "pending" && (
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={cancellingId === order._id}
                              onClick={() => handleCancelOrder(order._id)}
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Cancel
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg">
            <CardContent className="space-y-4 p-6">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">
                    {selectedOrder.item?.itemName || "Order Details"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Vendor:{" "}
                    {selectedOrder.vendor?.businessName ||
                      selectedOrder.vendor?.name}
                  </p>
                </div>
                <Badge
                  className={
                    (
                      ORDER_STATUS_META[selectedOrder.status] ||
                      ORDER_STATUS_META.pending
                    ).color
                  }
                >
                  {
                    (
                      ORDER_STATUS_META[selectedOrder.status] ||
                      ORDER_STATUS_META.pending
                    ).label
                  }
                </Badge>
              </div>

              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-semibold">Delivery Date:</span>{" "}
                  {selectedOrder.deliveryDate}
                </p>
                <p>
                  <span className="font-semibold">Delivery Address:</span>{" "}
                  {selectedOrder.deliveryAddress}
                </p>
                {selectedOrder.message && (
                  <p>
                    <span className="font-semibold">Instructions:</span>{" "}
                    {selectedOrder.message}
                  </p>
                )}
              </div>

              <OrderTimeline history={selectedOrder.statusHistory} />

              <div className="flex justify-end gap-2 pt-2">
                {selectedOrder.status === "pending" && (
                  <Button
                    variant="destructive"
                    disabled={cancellingId === selectedOrder._id}
                    onClick={() => handleCancelOrder(selectedOrder._id)}
                  >
                    Cancel Order
                  </Button>
                )}
                <Button variant="outline" onClick={() => setSelectedOrder(null)}>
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

export default function CustomerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <CustomerDashboardContent />
    </ProtectedRoute>
  );
}
