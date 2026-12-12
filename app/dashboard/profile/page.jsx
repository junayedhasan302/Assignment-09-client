"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { prepareImageForUpload } from "@/lib/image-compress";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  ADMIN_NAV_ITEMS,
  CUSTOMER_NAV_ITEMS,
  VENDOR_NAV_ITEMS,
} from "@/lib/dashboard-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/ui/user-avatar";

function getNavForRole(role) {
  if (role === "admin") return ADMIN_NAV_ITEMS;
  if (role === "vendor") return VENDOR_NAV_ITEMS;
  return CUSTOMER_NAV_ITEMS;
}

function ProfileForm({ user, token, refreshAuth }) {
  const [name, setName] = useState(user?.name || "");
  const [image, setImage] = useState(user?.image || "");
  const [businessName, setBusinessName] = useState(user?.businessName || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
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
      setImage(res.url);
      toast.success("Profile image uploaded!");
    } catch (err) {
      toast.error(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        token,
        body: {
          name,
          image,
          ...(user?.role === "vendor" ? { businessName } : {}),
        },
      });
      await refreshAuth();
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <UserAvatar
            src={image}
            name={name || user?.name || "User"}
            className="h-12 w-12"
            iconClassName="h-6 w-6"
          />
          <div>
            <CardTitle>Account Information</CardTitle>
            <p className="text-xs text-muted-foreground capitalize">
              {user?.role || "member"} account
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email (Read-Only)</Label>
            <Input id="email" value={user?.email || ""} disabled />
          </div>

          {user?.role === "vendor" && (
            <div className="space-y-1.5">
              <Label htmlFor="businessName">Restaurant / Business Name</Label>
              <Input
                id="businessName"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="image">Profile Image URL</Label>
            <div className="flex gap-2">
              <Input
                id="image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://i.ibb.co/..."
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-muted px-3 text-xs font-semibold hover:bg-muted/80">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                Upload
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>
          </div>

          <Button type="submit" disabled={saving || uploading}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function ProfileSettingsContent() {
  const { user, token, refreshAuth } = useAuth();

  return (
    <DashboardShell
      title="Profile Settings"
      subtitle="Update your personal details and profile picture."
      navItems={getNavForRole(user?.role)}
      user={user}
    >
      <ProfileForm
        key={`${user?._id || "anon"}-${user?.updatedAt || ""}`}
        user={user}
        token={token}
        refreshAuth={refreshAuth}
      />
    </DashboardShell>
  );
}

export default function ProfileSettingsPage() {
  return (
    <ProtectedRoute>
      <ProfileSettingsContent />
    </ProtectedRoute>
  );
}
