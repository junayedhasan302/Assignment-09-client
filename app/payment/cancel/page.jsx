import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md text-center">
        <CardContent className="space-y-4 p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
            <XCircle className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-extrabold">Payment Cancelled</h1>
          <p className="text-sm text-muted-foreground">
            Your Stripe Checkout session was cancelled. No charges were made and
            your current plan remains unchanged.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link href="/dashboard/vendor/subscription">
              <Button className="w-full">Return to Subscription Plans</Button>
            </Link>
            <Link href="/dashboard/vendor">
              <Button variant="outline" className="w-full">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
