"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

type SessionValue = {
  /** Buyer account id, or null when signed out or in admin mode. */
  accountId: string | null;
  /** True when signed in as Buunni staff (operator console). */
  isAdmin: boolean;
  /** True once localStorage has been read on the client. */
  ready: boolean;
  setAccount: (id: string) => void;
  enterAdmin: () => void;
  signOut: () => void;
};

const STORAGE_KEY = "buunni:session";
const ADMIN = "admin";

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  // Stored value is an account id, the literal "admin", or null.
  const [value, setValue] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setValue(stored);
    } catch {
      // ignore
    }
    setReady(true);
  }, []);

  const persist = useCallback((next: string | null) => {
    setValue(next);
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, next);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const setAccount = useCallback((id: string) => persist(id), [persist]);
  const enterAdmin = useCallback(() => persist(ADMIN), [persist]);
  const signOut = useCallback(() => persist(null), [persist]);

  const isAdmin = value === ADMIN;
  const accountId = isAdmin ? null : value;

  return (
    <SessionContext.Provider
      value={{ accountId, isAdmin, ready, setAccount, enterAdmin, signOut }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
