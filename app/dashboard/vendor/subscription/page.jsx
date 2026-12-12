"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Check, Crown, Loader2, Sparkles, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { VENDOR_NAV_ITEMS } from "@/lib/dashboard-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getStatusBadge(user, isPremium) {
  if (isPremium) {
    if (user?.subscriptionStatus === "past_due") {
      return (
        <Badge className="border-red-300 bg-red-500 text-white">
          Past Due
        </Badge>
      );
    }
    if (user?.cancelAtPeriodEnd) {
      return (
        <Badge className="border-amber-300 bg-amber-500 text-white">
          Canceling at Period End
        </Badge>
      );
    }
    return (
      <Badge className="border-amber-400 bg-amber-500 text-white">
        Active Premium
      </Badge>
    );
  }

  if (user?.subscriptionStatus === "canceled") {
    return <Badge variant="outline">Canceled</Badge>;
  }
  if (user?.subscriptionStatus === "expired") {
    return <Badge variant="outline">Expired</Badge>;
  }
  return null;
}

function VendorSubscriptionContent() {
  const { user, token, refreshAuth } = useAuth();
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [loadingCancel, setLoadingCancel] = useState(false);

  const isPremium = user?.subscriptionPlan === "premium";
  const hasRecurringSub = Boolean(user?.stripeSubscriptionId);
  const isPastDue = isPremium && user?.subscriptionStatus === "past_due";
  const isCanceling = isPremium && Boolean(user?.cancelAtPeriodEnd);
  const expiryText = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt).toLocaleDateString()
    : null;

  async function handleUpgrade() {
    setLoadingCheckout(true);
    try {
      const res = await apiFetch("/subscriptions/checkout", {
        method: "POST",
        token,
      });
      if (res.url) {
        window.location.href = res.url;
      } else {
        toast.error("Could not start Stripe Checkout session.");
      }
    } catch (err) {
      toast.error(err.message || "Checkout initialization failed.");
    } finally {
      setLoadingCheckout(false);
    }
  }

  async function handleCancelAtPeriodEnd() {
    setLoadingCancel(true);
    try {
      const res = await apiFetch("/subscriptions/cancel", {
        method: "POST",
        token,
      });
      await refreshAuth();
      toast.success(
        res.message || "Subscription scheduled to cancel at the end of the billing period."
      );
    } catch (err) {
      toast.error(err.message || "Could not cancel subscription.");
    } finally {
      setLoadingCancel(false);
    }
  }

  return (
    <DashboardShell
      title="Subscription Plans"
      subtitle="Upgrade to Premium for unlimited menu items and featured placement."
      navItems={VENDOR_NAV_ITEMS}
      user={user}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {/* Free Plan */}
        <Card className={!isPremium ? "border-primary/50 ring-1 ring-primary/20" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Free Plan</CardTitle>
              {!isPremium && (
                <div className="flex items-center gap-2">
                  {getStatusBadge(user, isPremium)}
                  <Badge>Current Plan</Badge>
                </div>
              )}
            </div>
            <p className="text-3xl font-extrabold">$0</p>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-600" />
              <span>Maximum 3 active menu items</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-600" />
              <span>Basic Vendor Dashboard</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-600" />
              <span>Customer order management</span>
            </div>
            {!isPremium && user?.subscriptionStatus === "expired" && (
              <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                Your previous Premium period has expired. Upgrade anytime to restore unlimited items.
              </p>
            )}
            {!isPremium && user?.subscriptionStatus === "canceled" && (
              <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                Your previous subscription was canceled and reverted to the Free plan.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Premium Plan */}
        <Card className={isPremium ? "border-amber-500 ring-1 ring-amber-400/30" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                Premium Plan
              </CardTitle>
              {getStatusBadge(user, isPremium)}
            </div>
            <p className="text-3xl font-extrabold">
              $19.99{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / month
              </span>
            </p>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" />
                <span>Unlimited active menu items</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" />
                <span>Verified Premium Vendor badge</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>Featured menu placement on Home &amp; Browse</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" />
                <span>All Free plan features included</span>
              </div>
            </div>

            {isPremium ? (
              <div className="space-y-3">
                {isPastDue ? (
                  <p className="flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-xs font-medium text-red-700 dark:text-red-300">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      Your latest renewal payment failed (Past Due).
                      {expiryText ? ` Current access runs until ${expiryText}.` : ""}
                    </span>
                  </p>
                ) : isCanceling ? (
                  <p className="rounded-xl bg-amber-500/10 p-3 text-xs font-medium text-amber-700 dark:text-amber-300">
                    Your subscription is scheduled to cancel at the end of the billing period.
                    {expiryText ? ` Premium access remains active until ${expiryText}.` : ""}
                  </p>
                ) : (
                  <p className="rounded-xl bg-amber-500/10 p-3 text-xs font-medium text-amber-700 dark:text-amber-300">
                    Your Premium subscription is active!
                    {expiryText
                      ? hasRecurringSub
                        ? ` Next renewal on ${expiryText}.`
                        : ` Valid until ${expiryText}.`
                      : ""}
                  </p>
                )}

                {hasRecurringSub && !isCanceling && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full text-red-600 hover:text-red-700"
                    disabled={loadingCancel}
                    onClick={handleCancelAtPeriodEnd}
                  >
                    {loadingCancel ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    Cancel at Period End
                  </Button>
                )}
              </div>
            ) : (
              <Button
                variant="accent"
                className="w-full"
                disabled={loadingCheckout}
                onClick={handleUpgrade}
              >
                {loadingCheckout && <Loader2 className="h-4 w-4 animate-spin" />}
                Upgrade to Premium ($19.99/mo)
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

export default function VendorSubscriptionPage() {
  return (
    <ProtectedRoute allowedRoles={["vendor"]}>
      <VendorSubscriptionContent />
    </ProtectedRoute>
  );
}
