"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ThemeProvider } from "next-themes";
import { Toaster, toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

const AuthContext = createContext({
  user: null,
  token: null,
  loading: true,
  refreshAuth: async () => null,
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AppProviders({ children }) {
  const { data: session, isPending } = authClient.useSession();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [syncing, setSyncing] = useState(true);

  const syncWithBackend = useCallback(async (activeSession) => {
    if (!activeSession?.user) {
      setUser(null);
      setToken(null);
      setSyncing(false);
      return null;
    }

    setSyncing(true);
    try {
      const tokenRes = await authClient.token();
      const jwt = tokenRes?.data?.token;
      if (!jwt) {
        throw new Error("Could not retrieve authentication token.");
      }

      let pendingMeta = {};
      if (typeof window !== "undefined") {
        const raw = sessionStorage.getItem("pizzahub_pending_signup");
        if (raw) {
          try {
            pendingMeta = JSON.parse(raw);
          } catch {
            pendingMeta = {};
          }
        }
      }

      const syncRes = await apiFetch("/users/sync", {
        method: "POST",
        token: jwt,
        body: {
          role: pendingMeta.role,
          businessName: pendingMeta.businessName,
          name: activeSession.user.name,
          image: pendingMeta.image || activeSession.user.image || "",
        },
      });

      if (typeof window !== "undefined") {
        sessionStorage.removeItem("pizzahub_pending_signup");
      }

      setToken(jwt);
      setUser(syncRes.user);
      return syncRes.user;
    } catch (error) {
      if (error.status === 403) {
        toast.error(error.message || "Your account has been blocked.");
        await authClient.signOut();
      }
      setUser(null);
      setToken(null);
      return null;
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        syncWithBackend(session);
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [session, isPending, syncWithBackend]);

  const refreshAuth = useCallback(async () => {
    return syncWithBackend(session);
  }, [session, syncWithBackend]);

  const signOut = useCallback(async () => {
    setUser(null);
    setToken(null);
    await authClient.signOut();
    toast.success("Signed out successfully.");
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AuthContext.Provider
        value={{
          user,
          token,
          loading: isPending || syncing,
          refreshAuth,
          signOut,
        }}
      >
        {children}
        <Toaster richColors position="top-right" closeButton />
      </AuthContext.Provider>
    </ThemeProvider>
  );
}
