import { useState, useEffect, useCallback } from "react";
import { User, fetchCurrentUser, getSession, clearSession } from "../lib/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    setLoading(true);
    try {
      const stored = await getSession();
      if (stored) {
        setSession(stored);
        const u = await fetchCurrentUser(stored);
        setUser(u);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const logout = useCallback(async () => {
    await clearSession();
    setSession(null);
    setUser(null);
  }, []);

  return {
    user,
    session,
    loading,
    isAuthenticated: !!user,
    reload: loadSession,
    logout,
  };
}
