"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Crown, Loader2, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { VENDOR_NAV_ITEMS } from "@/lib/dashboard-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function VendorSubscriptionContent() {
  const { user, token } = useAuth();
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  const isPremium = user?.subscriptionPlan === "premium";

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
              {!isPremium && <Badge>Current Plan</Badge>}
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
          </CardContent>
        </Card>

        {/* Premium Plan */}
        <Card className={isPremium ? "border-amber-500 ring-1 ring-amber-400/30" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                Premium Plan
              </CardTitle>
              {isPremium && (
                <Badge className="bg-amber-500 text-white border-amber-400">
                  Active Premium
                </Badge>
              )}
            </div>
            <p className="text-3xl font-extrabold">
              Stripe Checkout{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / configured billing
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
              <p className="rounded-xl bg-amber-500/10 p-3 text-xs font-medium text-amber-700 dark:text-amber-300">
                Your Premium subscription is active!
                {user?.subscriptionExpiresAt
                  ? ` Valid until ${new Date(user.subscriptionExpiresAt).toLocaleDateString()}.`
                  : ""}
              </p>
            ) : (
              <Button
                variant="accent"
                className="w-full"
                disabled={loadingCheckout}
                onClick={handleUpgrade}
              >
                {loadingCheckout && <Loader2 className="h-4 w-4 animate-spin" />}
                Upgrade to Premium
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
