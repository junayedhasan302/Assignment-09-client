"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Flame,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

const orderSchema = z.object({
  deliveryDate: z.string().min(1, "Please select a delivery date."),
  deliveryAddress: z
    .string()
    .trim()
    .min(5, "Please enter a complete delivery address."),
  message: z.string().trim().max(500).optional(),
});

export default function MenuItemDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();

  const [item, setItem] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      deliveryDate: new Date().toISOString().split("T")[0],
      deliveryAddress: "",
      message: "",
    },
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(`/menu/${id}`)}`);
    }
  }, [authLoading, user, router, id]);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    (async () => {
      try {
        const res = await apiFetch(`/menu/${id}`, { token });
        if (active) {
          setItem(res.item);
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message || "Menu item could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, token, authLoading, user]);

  function onSubmitOrder(values) {
    if (!user || !token) {
      router.push(`/sign-in?redirect=${encodeURIComponent(`/menu/${id}`)}`);
      return;
    }
    setCheckoutOrder(values);
  }

  async function handleConfirmCheckout() {
    if (!checkoutOrder || !user || !token) return;

    setSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 550));
      await apiFetch("/orders", {
        method: "POST",
        token,
        body: {
          itemId: item._id,
          deliveryDate: checkoutOrder.deliveryDate,
          deliveryAddress: checkoutOrder.deliveryAddress,
          message: checkoutOrder.message || "",
        },
      });
      toast.success(
        paymentMethod === "card"
          ? "Payment confirmed & order placed! Track it in your dashboard."
          : "Order placed (Cash on Delivery)! Track it in your dashboard."
      );
      setCheckoutOrder(null);
      reset();
      router.push("/dashboard/customer");
    } catch (err) {
      toast.error(err.message || "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || !user || loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-9 w-36 rounded-full" />
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
            <div className="grid grid-cols-3 gap-3">
              <Skeleton className="h-16 rounded-2xl" />
              <Skeleton className="h-16 rounded-2xl" />
              <Skeleton className="h-16 rounded-2xl" />
            </div>
          </div>
          <div className="space-y-5 lg:col-span-5">
            <Skeleton className="h-10 w-3/4 rounded-xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold">Item Not Available</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "The requested menu item does not exist."}
        </p>
        <Link href="/menu" className="mt-6">
          <Button className="rounded-full px-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Browse Menu
          </Button>
        </Link>
      </div>
    );
  }

  const images =
    item.images && item.images.length > 0
      ? item.images
      : [
          "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
        ];

  const isOwnItem = user && String(user._id) === String(item.vendorId);
  const isVendor = user?.role === "vendor";
  const isAdmin = user?.role === "admin";
  const isOrderable = item.status === "approved";
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Artisan Pizzeria";
  const vendorInitial = vendorName.charAt(0).toUpperCase();

  return (
    <div className="relative flex-1 overflow-x-clip bg-[radial-gradient(ellipse_at_top,_rgba(223,70,28,0.08),_transparent_60%)]">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Top Breadcrumb Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-sm font-semibold text-foreground shadow-sm backdrop-blur-sm transition-all hover:-translate-x-0.5 hover:border-primary/40 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Menu
          </Link>

          <div className="hidden items-center gap-2 text-xs font-medium text-muted-foreground sm:flex">
            <Link href="/menu" className="hover:text-foreground">
              Menu
            </Link>
            <span>/</span>
            <span>{item.category}</span>
            <span>/</span>
            <span className="max-w-[180px] truncate text-foreground">
              {item.itemName}
            </span>
          </div>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Left Column: Sticky Visual Showcase */}
          <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-7">
            <div className="group relative overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl shadow-black/5 dark:shadow-black/30">
              <Image
                src={images[selectedImage] || images[0]}
                alt={item.itemName}
                width={1200}
                height={900}
                unoptimized
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

              {/* Floating Top Badges */}
              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                <Badge className="border-white/20 bg-black/55 text-white backdrop-blur-md">
                  {item.category}
                </Badge>
                {item.vendor?.subscriptionPlan === "premium" && (
                  <Badge className="border-amber-300/40 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md">
                    <Sparkles className="h-3 w-3" />
                    Premium Kitchen
                  </Badge>
                )}
              </div>

              {!isOrderable && (
                <div className="absolute right-4 top-4">
                  <Badge className="border-red-300 bg-red-600/90 text-white backdrop-blur-md">
                    Unavailable ({item.status})
                  </Badge>
                </div>
              )}

              {/* Bottom Overlay Caption */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-medium text-white/90">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 backdrop-blur-md">
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  Handcrafted Fresh to Order
                </span>
                {images.length > 1 && (
                  <span className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-md">
                    {selectedImage + 1} / {images.length}
                  </span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`overflow-hidden rounded-2xl border-2 transition-all cursor-pointer ${
                      selectedImage === idx
                        ? "border-primary ring-2 ring-primary/25 ring-offset-2 ring-offset-background"
                        : "border-border/60 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${item.itemName} ${idx + 1}`}
                      width={240}
                      height={240}
                      unoptimized
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Kitchen Highlights Strip */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/80 p-3.5 shadow-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Flame className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">Hot &amp; Fresh</p>
                  <p className="truncate text-[11px] text-muted-foreground">Made on order</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/80 p-3.5 shadow-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">Scheduled</p>
                  <p className="truncate text-[11px] text-muted-foreground">Pick your date</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/80 p-3.5 shadow-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">Verified</p>
                  <p className="truncate text-[11px] text-muted-foreground">Quality checked</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Details + Order Card */}
          <div className="space-y-6 lg:col-span-5">
            {/* Title, Price & Description */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  {item.itemName}
                </h1>
                <div className="shrink-0 rounded-2xl border border-primary/20 bg-primary/10 px-4 py-2 text-right">
                  <span className="block text-2xl font-black tracking-tight text-primary sm:text-3xl">
                    ${Number(item.price).toFixed(2)}
                  </span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Per Order
                  </span>
                </div>
              </div>

              <p className="text-base leading-relaxed text-muted-foreground">
                {item.description}
              </p>

              {/* Kitchen / Vendor Info Card */}
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F47B20] to-[#C94B16] font-display text-base font-bold text-white shadow-sm">
                    {vendorInitial}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 text-primary" />
                      <span className="text-sm font-bold">{vendorName}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-accent" />
                      <span>{item.location}</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" className="shrink-0 text-[11px]">
                  Local Kitchen
                </Badge>
              </div>
            </div>

            {/* Premium Order Card */}
            <Card className="overflow-hidden rounded-3xl border-border/80 shadow-xl shadow-black/5 dark:shadow-black/30">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#F47B20] via-[#DF461C] to-[#F59E0B]" />
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 font-display text-xl">
                  <Truck className="h-5 w-5 text-primary" />
                  Order This Pizza
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Choose your delivery date and add any special kitchen instructions.
                </p>
              </CardHeader>

              <CardContent>
                {!isOrderable ? (
                  <div className="rounded-2xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
                    This item is currently not active for ordering.
                  </div>
                ) : !user ? (
                  <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/40 p-5 text-center">
                    <p className="text-sm text-muted-foreground">
                      Sign in to place your order and track kitchen acceptance in real time.
                    </p>
                    <Link href={`/sign-in?redirect=${encodeURIComponent(`/menu/${id}`)}`}>
                      <Button className="w-full rounded-xl bg-gradient-to-r from-[#F47B20] to-[#DF461C] text-white shadow-md shadow-primary/20 hover:brightness-110">
                        Sign In to Order
                      </Button>
                    </Link>
                  </div>
                ) : isAdmin ? (
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm font-medium text-amber-700 dark:text-amber-300">
                    Admin accounts cannot place customer orders.
                  </div>
                ) : isOwnItem ? (
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm font-medium text-amber-700 dark:text-amber-300">
                    Vendors cannot order their own menu items.
                  </div>
                ) : isVendor ? (
                  <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm font-medium text-amber-700 dark:text-amber-300">
                    Vendor accounts cannot place customer orders. Please sign in with a customer account.
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmitOrder)} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="deliveryDate">Delivery Date</Label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="deliveryDate"
                          type="date"
                          min={new Date().toISOString().split("T")[0]}
                          className="rounded-xl pl-10"
                          {...register("deliveryDate")}
                        />
                      </div>
                      {errors.deliveryDate && (
                        <p className="text-xs text-red-600">
                          {errors.deliveryDate.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="deliveryAddress">Delivery Address</Label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="deliveryAddress"
                          placeholder="123 Main St, Apt 4B"
                          className="rounded-xl pl-10"
                          {...register("deliveryAddress")}
                        />
                      </div>
                      {errors.deliveryAddress && (
                        <p className="text-xs text-red-600">
                          {errors.deliveryAddress.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="message" className="flex items-center gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                        Special Instructions (Optional)
                      </Label>
                      <Textarea
                        id="message"
                        rows={3}
                        className="rounded-xl"
                        placeholder="Extra crispy crust, ring doorbell on arrival..."
                        {...register("message")}
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-muted/40 px-4 py-3 text-sm">
                      <span className="font-medium text-muted-foreground">Order Total</span>
                      <span className="text-lg font-black text-foreground">
                        ${Number(item.price).toFixed(2)}
                      </span>
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full rounded-xl bg-gradient-to-r from-[#F47B20] to-[#DF461C] font-bold text-white shadow-lg shadow-primary/25 transition-all hover:brightness-110"
                      disabled={submitting}
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      Place Order (${Number(item.price).toFixed(2)})
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Stripe-style Demo Checkout Confirmation Modal */}
      {checkoutOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
            {/* Top Stripe-vibe Indigo Bar */}
            <div className="flex items-center justify-between bg-[#635BFF] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                <span id="checkout-modal-title" className="text-sm font-bold tracking-wide">
                  P For Pizza • Secured Checkout
                </span>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setCheckoutOrder(null)}
                aria-label="Close checkout"
                className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Order Summary */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-muted/40 p-3.5">
                <Image
                  src={images[0]}
                  alt={item.itemName}
                  width={64}
                  height={64}
                  unoptimized
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{item.itemName}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {vendorName} • {checkoutOrder.deliveryDate}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {checkoutOrder.deliveryAddress}
                  </p>
                </div>
                <span className="shrink-0 text-lg font-black text-foreground">
                  ${Number(item.price).toFixed(2)}
                </span>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Payment Method
                </p>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    paymentMethod === "card"
                      ? "border-[#635BFF] bg-[#635BFF]/5 ring-2 ring-[#635BFF]/20"
                      : "border-border hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#635BFF]">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Express Card (Demo)</p>
                      <p className="text-xs text-muted-foreground">
                        •••• •••• •••• 4242 • No live charge
                      </p>
                    </div>
                  </div>
                  {paymentMethod === "card" && (
                    <CheckCircle2 className="h-4 w-4 text-[#635BFF]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    paymentMethod === "cod"
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Truck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Cash on Delivery</p>
                      <p className="text-xs text-muted-foreground">
                        Pay when your hot pizza arrives
                      </p>
                    </div>
                  </div>
                  {paymentMethod === "cod" && (
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  )}
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={submitting}
                onClick={handleConfirmCheckout}
                className="w-full rounded-xl bg-[#635BFF] font-bold text-white shadow-lg shadow-[#635BFF]/25 transition-all hover:bg-[#5249F5]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    {paymentMethod === "card"
                      ? `Pay $${Number(item.price).toFixed(2)}`
                      : `Confirm Order ($${Number(item.price).toFixed(2)})`}
                  </>
                )}
              </Button>

              <p className="text-center text-[11px] text-muted-foreground">
                Demo checkout confirmation — no real card is charged.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
