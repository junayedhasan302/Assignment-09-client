"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, Crown } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentSuccessPage() {
  const { refreshAuth } = useAuth();

  useEffect(() => {
    // Re-sync user profile so UI reflects Premium status once Stripe webhook finishes
    const timer = setTimeout(() => {
      refreshAuth();
    }, 1500);
    return () => clearTimeout(timer);
  }, [refreshAuth]);

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md text-center">
        <CardContent className="space-y-4 p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="font-display text-2xl font-bold">Payment Completed!</h1>
          <p className="text-sm text-muted-foreground">
            Thank you for upgrading to P For Pizza Vendor Premium. Your account is
            activated automatically as soon as Stripe&apos;s verified webhook is
            confirmed.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link href="/dashboard/vendor">
              <Button className="w-full">
                <Crown className="h-4 w-4" />
                Go to Vendor Dashboard
              </Button>
            </Link>
            <Link href="/dashboard/vendor/subscription">
              <Button variant="outline" className="w-full">
                Check Subscription Status
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
