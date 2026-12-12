"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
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
  const lastSyncedAuthIdRef = useRef(null);

  const syncWithBackend = useCallback(async (activeSession, { force = false } = {}) => {
    const authUserId = activeSession?.user?.id;
    if (!authUserId) {
      lastSyncedAuthIdRef.current = null;
      setUser(null);
      setToken(null);
      setSyncing(false);
      return null;
    }

    // Avoid re-syncing and resetting loading state on window focus / tab switch for the same user
    if (!force && lastSyncedAuthIdRef.current === authUserId) {
      setSyncing(false);
      return null;
    }

    // Only block UI with loading state on initial sign-in/load, not background refresh
    if (!lastSyncedAuthIdRef.current) {
      setSyncing(true);
    }
    try {
      const tokenRes = await authClient.token();
      const jwt = tokenRes?.data?.token;
      if (!jwt) {
        throw new Error("Could not retrieve authentication token.");
      }

      let pendingMeta = {};
      if (typeof window !== "undefined") {
        const raw = sessionStorage.getItem("pfp_pending_signup");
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
        sessionStorage.removeItem("pfp_pending_signup");
      }

      lastSyncedAuthIdRef.current = authUserId;
      setToken(jwt);
      setUser(syncRes.user);
      return syncRes.user;
    } catch (error) {
      if (error.status === 403) {
        toast.error(error.message || "Your account has been blocked.");
        await authClient.signOut();
      }
      lastSyncedAuthIdRef.current = null;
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
    return syncWithBackend(session, { force: true });
  }, [session, syncWithBackend]);

  const signOut = useCallback(async () => {
    lastSyncedAuthIdRef.current = null;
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
