"use client";

import { createContext, useContext, useState } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

const AuthContext = createContext({
  user: null,
  token: null,
  loading: false,
  refreshAuth: async () => {},
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AppProviders({ children }) {
  // Phase 4 will wire Better Auth session + JWT + /api/users/sync here
  const [authState] = useState({
    user: null,
    token: null,
    loading: false,
    refreshAuth: async () => {},
    signOut: async () => {},
  });

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AuthContext.Provider value={authState}>
        {children}
        <Toaster richColors position="top-right" closeButton />
      </AuthContext.Provider>
    </ThemeProvider>
  );
}
