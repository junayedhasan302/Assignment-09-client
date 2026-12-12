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
  Loader2,
  MapPin,
  ShieldAlert,
  Sparkles,
  Store,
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
  const { user, token } = useAuth();

  const [item, setItem] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
  }, [id, token]);

  async function onSubmitOrder(values) {
    if (!user || !token) {
      router.push(`/sign-in?redirect=${encodeURIComponent(`/menu/${id}`)}`);
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/orders", {
        method: "POST",
        token,
        body: {
          itemId: item._id,
          deliveryDate: values.deliveryDate,
          deliveryAddress: values.deliveryAddress,
          message: values.message || "",
        },
      });
      toast.success("Order placed! Track it in your Customer Dashboard.");
      reset();
      router.push("/dashboard/customer");
    } catch (err) {
      toast.error(err.message || "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-8 w-40" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <ShieldAlert className="mb-4 h-12 w-12 text-primary" />
        <h1 className="text-2xl font-extrabold">Item Not Available</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "The requested menu item does not exist."}
        </p>
        <Link href="/menu" className="mt-6">
          <Button>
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
  const isAdmin = user?.role === "admin";
  const isOrderable = item.status === "approved";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/menu"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Menu
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Image
              src={images[selectedImage] || images[0]}
              alt={item.itemName}
              width={1000}
              height={750}
              unoptimized
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`overflow-hidden rounded-xl border-2 cursor-pointer ${
                    selectedImage === idx
                      ? "border-primary"
                      : "border-transparent opacity-70 hover:opacity-100"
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
        </div>

        {/* Details + Order Card */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{item.category}</Badge>
              {item.vendor?.subscriptionPlan === "premium" && (
                <Badge className="border-amber-300 bg-amber-500 text-white">
                  <Sparkles className="h-3 w-3" />
                  Premium Vendor
                </Badge>
              )}
              {!isOrderable && (
                <Badge className="bg-red-100 text-red-700 border-red-200">
                  Currently Unavailable ({item.status})
                </Badge>
              )}
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h1 className="text-3xl font-extrabold tracking-tight">
                {item.itemName}
              </h1>
              <span className="text-3xl font-black text-primary">
                ${Number(item.price).toFixed(2)}
              </span>
            </div>

            <p className="mt-4 leading-relaxed text-muted-foreground">
              {item.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-4 rounded-2xl border border-border bg-muted/40 p-4 text-sm">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-accent" />
                <span className="font-semibold">
                  {item.vendor?.businessName || item.vendor?.name || "Pizzeria"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{item.location}</span>
              </div>
            </div>
          </div>

          {/* Order Box */}
          <Card>
            <CardHeader>
              <CardTitle>Order This Pizza</CardTitle>
            </CardHeader>
            <CardContent>
              {!isOrderable ? (
                <p className="text-sm text-muted-foreground">
                  This item is currently not active for ordering.
                </p>
              ) : !user ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Please sign in to place an order and track your delivery.
                  </p>
                  <Link href={`/sign-in?redirect=${encodeURIComponent(`/menu/${id}`)}`}>
                    <Button className="w-full">Sign In to Order</Button>
                  </Link>
                </div>
              ) : isAdmin ? (
                <p className="text-sm font-medium text-amber-600">
                  Admin accounts cannot place customer orders.
                </p>
              ) : isOwnItem ? (
                <p className="text-sm font-medium text-amber-600">
                  Vendors cannot order their own menu items.
                </p>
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
                        className="pl-10"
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
                    <Input
                      id="deliveryAddress"
                      placeholder="123 Main St, Apt 4B"
                      {...register("deliveryAddress")}
                    />
                    {errors.deliveryAddress && (
                      <p className="text-xs text-red-600">
                        {errors.deliveryAddress.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message">
                      Special Instructions (Optional)
                    </Label>
                    <Textarea
                      id="message"
                      placeholder="Extra crispy crust, ring doorbell on arrival..."
                      {...register("message")}
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={submitting}>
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
  );
}
