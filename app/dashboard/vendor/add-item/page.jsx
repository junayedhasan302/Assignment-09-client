"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { prepareImageForUpload } from "@/lib/image-compress";
import { PIZZA_CATEGORIES } from "@/lib/constants";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { VENDOR_NAV_ITEMS } from "@/lib/dashboard-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const addItemSchema = z.object({
  itemName: z.string().trim().min(2, "Item name must be at least 2 characters."),
  category: z.enum(PIZZA_CATEGORIES),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
  price: z.coerce.number().positive("Price must be greater than 0."),
  location: z.string().trim().min(2, "Location is required."),
});

function AddMenuItemContent() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addItemSchema),
    defaultValues: {
      itemName: "",
      category: PIZZA_CATEGORIES[0],
      description: "",
      price: "",
      location: "",
    },
  });

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (images.length >= 5) {
      toast.error("Maximum 5 images per menu item.");
      return;
    }

    setUploading(true);
    try {
      const readyFile = await prepareImageForUpload(file);
      const formData = new FormData();
      formData.append("image", readyFile);
      const res = await apiFetch("/upload/image", {
        method: "POST",
        token,
        body: formData,
        isFormData: true,
      });
      setImages((prev) => [...prev, res.url]);
      toast.success("Image uploaded to ImgBB!");
    } catch (err) {
      toast.error(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function onSubmit(values) {
    if (images.length === 0) {
      toast.error("Please upload at least one item image.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/vendor/menu", {
        method: "POST",
        token,
        body: {
          ...values,
          price: Number(values.price),
          images,
        },
      });
      toast.success("Menu item submitted! It is now pending admin approval.");
      router.push("/dashboard/vendor/my-items");
    } catch (err) {
      toast.error(err.message || "Could not create menu item.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell
      title="Add Menu Item"
      subtitle="Submit a new pizza or side item for admin approval."
      navItems={VENDOR_NAV_ITEMS}
      user={user}
    >
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Item Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="itemName">Item Name</Label>
              <Input
                id="itemName"
                placeholder="Wood-Fired Margherita"
                {...register("itemName")}
              />
              {errors.itemName && (
                <p className="text-xs text-red-600">{errors.itemName.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register("category")}
                >
                  {PIZZA_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="price">Price (USD)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="14.99"
                  {...register("price")}
                />
                {errors.price && (
                  <p className="text-xs text-red-600">{errors.price.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">Location / City</Label>
              <Input
                id="location"
                placeholder="Downtown Brooklyn, NY"
                {...register("location")}
              />
              {errors.location && (
                <p className="text-xs text-red-600">{errors.location.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="San Marzano tomato sauce, fresh mozzarella, basil, and extra-virgin olive oil..."
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* ImgBB Image Upload */}
            <div className="space-y-2">
              <Label>Item Images (Uploaded via ImgBB)</Label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-2.5 text-sm font-medium hover:bg-muted">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-primary" />
                  )}
                  <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleImageUpload}
                  />
                </label>
              </div>

              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {images.map((url, idx) => (
                    <div
                      key={idx}
                      className="group relative overflow-hidden rounded-xl border border-border"
                    >
                      <Image
                        src={url}
                        alt={`Uploaded ${idx + 1}`}
                        width={160}
                        height={160}
                        unoptimized
                        className="aspect-square w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white opacity-90 hover:bg-red-600 cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button type="submit" disabled={submitting || uploading}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Menu Item
            </Button>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}

export default function AddMenuItemPage() {
  return (
    <ProtectedRoute allowedRoles={["vendor"]}>
      <AddMenuItemContent />
    </ProtectedRoute>
  );
}
