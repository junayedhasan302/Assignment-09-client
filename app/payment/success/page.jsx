"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Crown, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { token, refreshAuth } = useAuth();
  const [verifying, setVerifying] = useState(Boolean(sessionId));
  const [activated, setActivated] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const verifiedRef = useRef(false);

  useEffect(() => {
    if (!sessionId) {
      refreshAuth();
      return;
    }
    if (!token || verifiedRef.current) return;
    verifiedRef.current = true;

    let cancelled = false;
    (async () => {
      setVerifying(true);
      setVerifyError("");
      try {
        await apiFetch("/subscriptions/verify-session", {
          method: "POST",
          token,
          body: { sessionId },
        });
        await refreshAuth();
        if (!cancelled) setActivated(true);
      } catch (err) {
        if (!cancelled) {
          setVerifyError(err.message || "Could not verify payment session yet.");
        }
        await refreshAuth();
      } finally {
        if (!cancelled) setVerifying(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId, token, refreshAuth]);

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md text-center">
        <CardContent className="space-y-4 p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
            {verifying ? (
              <Loader2 className="h-9 w-9 animate-spin" />
            ) : (
              <CheckCircle2 className="h-9 w-9" />
            )}
          </div>
          <h1 className="font-display text-2xl font-bold">
            {verifying ? "Activating Premium..." : "Payment Completed!"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {verifying
              ? "Confirming your Stripe checkout session and upgrading your vendor account..."
              : activated
              ? "Thank you for upgrading! Your P For Pizza Vendor Premium plan is now active."
              : verifyError
              ? verifyError
              : "Thank you for upgrading to P For Pizza Vendor Premium. Your account is activated automatically as soon as Stripe's payment is confirmed."}
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link href="/dashboard/vendor">
              <Button className="w-full" disabled={verifying}>
                <Crown className="h-4 w-4" />
                Go to Vendor Dashboard
              </Button>
            </Link>
            <Link href="/dashboard/vendor/subscription">
              <Button variant="outline" className="w-full" disabled={verifying}>
                Check Subscription Status
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center px-4 py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
