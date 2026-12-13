"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  Edit,
  Eye,
  ImagePlus,
  Loader2,
  PlusCircle,
  Power,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { prepareImageForUpload } from "@/lib/image-compress";
import { MENU_STATUS_META, PIZZA_CATEGORIES } from "@/lib/constants";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { VENDOR_NAV_ITEMS } from "@/lib/dashboard-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

function MyMenuItemsContent() {
  const { user, token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const loadItems = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiFetch("/vendor/menu", { token });
      setItems(res.items || []);
    } catch (err) {
      toast.error(err.message || "Failed to load your menu items.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadItems();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadItems]);

  async function handleToggleAvailability(item) {
    const nextAvailability = item.status === "inactive" ? "active" : "inactive";
    try {
      await apiFetch(`/vendor/menu/${item._id}`, {
        method: "PATCH",
        token,
        body: { availability: nextAvailability },
      });
      toast.success(
        nextAvailability === "inactive"
          ? "Item marked inactive."
          : "Item re-activated and submitted for review."
      );
      loadItems();
    } catch (err) {
      toast.error(err.message || "Could not update availability.");
    }
  }

  async function handleDelete(id) {
    try {
      await apiFetch(`/vendor/menu/${id}`, {
        method: "DELETE",
        token,
      });
      toast.success("Menu item deleted.");
      setDeletingId(null);
      loadItems();
    } catch (err) {
      toast.error(err.message || "Delete failed.");
    }
  }

  async function handleEditImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !editingItem) return;
    const currentImages = editingItem.images || [];
    if (currentImages.length >= 5) {
      toast.error("Maximum 5 images per menu item.");
      e.target.value = "";
      return;
    }

    setUploadingImage(true);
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
      setEditingItem((prev) =>
        prev ? { ...prev, images: [...(prev.images || []), res.url] } : prev
      );
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err.message || "Image upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingItem) return;
    if (!editingItem.images || editingItem.images.length === 0) {
      toast.error("At least one item image is required.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`/vendor/menu/${editingItem._id}`, {
        method: "PATCH",
        token,
        body: {
          itemName: editingItem.itemName,
          category: editingItem.category,
          price: Number(editingItem.price),
          location: editingItem.location,
          description: editingItem.description,
          images: editingItem.images,
        },
      });
      toast.success("Menu item updated.");
      setEditingItem(null);
      loadItems();
    } catch (err) {
      toast.error(err.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell
      title="My Menu Items"
      subtitle="View approval status, edit details, toggle availability, or remove items."
      navItems={VENDOR_NAV_ITEMS}
      user={user}
    >
      <div className="flex justify-end">
        <Link href="/dashboard/vendor/add-item">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Add Menu Item
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center">
          <UtensilsCrossed className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="text-lg font-bold">No menu items yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first pizza to get started!
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const statusMeta = MENU_STATUS_META[item.status] || MENU_STATUS_META.pending;
            return (
              <Card key={item._id}>
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <Image
                      src={item.images?.[0]}
                      alt={item.itemName}
                      width={96}
                      height={80}
                      unoptimized
                      className="h-20 w-24 shrink-0 rounded-xl object-cover bg-muted"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold">{item.itemName}</h3>
                        <Badge className={statusMeta.color}>{statusMeta.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.category} • {item.location} •{" "}
                        <span className="font-bold text-primary">
                          ${Number(item.price).toFixed(2)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href={`/menu/${item._id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setEditingItem({
                          ...item,
                          images: Array.isArray(item.images) ? [...item.images] : [],
                        })
                      }
                    >
                      <Edit className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    {item.status !== "rejected" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleAvailability(item)}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {item.status === "inactive" ? "Activate" : "Deactivate"}
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeletingId(item._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="max-h-[90vh] w-full max-w-lg overflow-y-auto">
            <CardContent className="space-y-4 p-6">
              <h3 className="text-lg font-bold">Edit Menu Item</h3>
              <form onSubmit={handleSaveEdit} className="space-y-3">
                <div className="space-y-1">
                  <Label>Item Name</Label>
                  <Input
                    value={editingItem.itemName}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, itemName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Category</Label>
                    <select
                      value={editingItem.category}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, category: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm"
                    >
                      {PIZZA_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editingItem.price}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, price: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Location</Label>
                  <Input
                    value={editingItem.location}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, location: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>Description</Label>
                  <Textarea
                    value={editingItem.description}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, description: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Item Images (Max 5)</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-3.5 py-2 text-sm font-medium hover:bg-muted">
                      {uploadingImage ? (
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      ) : (
                        <ImagePlus className="h-4 w-4 text-primary" />
                      )}
                      <span>{uploadingImage ? "Uploading..." : "Add / Change Image"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        disabled={uploadingImage || (editingItem.images?.length || 0) >= 5}
                        onChange={handleEditImageUpload}
                      />
                    </label>
                  </div>
                  {editingItem.images?.length > 0 && (
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                      {editingItem.images.map((url, idx) => (
                        <div
                          key={`${url}-${idx}`}
                          className="group relative overflow-hidden rounded-xl border border-border"
                        >
                          <Image
                            src={url}
                            alt={`Item image ${idx + 1}`}
                            width={120}
                            height={120}
                            unoptimized
                            className="aspect-square w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingItem((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      images: prev.images.filter((_, i) => i !== idx),
                                    }
                                  : prev
                              )
                            }
                            className="absolute right-1 top-1 cursor-pointer rounded-full bg-black/70 p-1 text-white opacity-90 hover:bg-red-600"
                            aria-label="Remove image"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving || uploadingImage}
                    onClick={() => setEditingItem(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving || uploadingImage}>
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm">
            <CardContent className="space-y-4 p-6">
              <h3 className="text-lg font-bold">Delete Menu Item?</h3>
              <p className="text-sm text-muted-foreground">
                This action cannot be undone. Are you sure you want to delete this
                item?
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeletingId(null)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(deletingId)}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}

export default function MyMenuItemsPage() {
  return (
    <ProtectedRoute allowedRoles={["vendor"]}>
      <MyMenuItemsContent />
    </ProtectedRoute>
  );
}
