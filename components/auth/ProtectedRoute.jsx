"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AppProviders";
import { LoadingPizza } from "@/components/ui/LoadingPizza";

function getRoleDashboard(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(getRoleDashboard(user.role));
    }
  }, [user, loading, allowedRoles, router, pathname]);

  if ((!user && loading) || !user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <LoadingPizza label="Verifying your PFP session..." />
      </div>
    );
  }

  return children;
}
