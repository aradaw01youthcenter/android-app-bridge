// The signed-in user, kept in one place. The single auth listener is started in __root.tsx.
import type { User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";

/** undefined while the session is still being read; null when signed out. */
export type AuthUser = User | null | undefined;
export type IdentityEvent = "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED";

let current: AuthUser;
const listeners = new Set<() => void>();

function setUser(next: User | null): boolean {
  const changed = current === undefined || (current?.id ?? null) !== (next?.id ?? null);
  if (!changed) return false;
  current = next;
  listeners.forEach((listener) => listener());
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Starts the one auth listener. Calls back only when the signed-in person actually changes. */
export function startAuthListener(onIdentityChange: (event: IdentityEvent) => void): () => void {
  void supabase.auth.getSession().then(({ data }) => {
    if (current === undefined) setUser(data.session?.user ?? null);
  });
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
    const wasKnown = current !== undefined;
    if (setUser(session?.user ?? null) && wasKnown) onIdentityChange(event);
  });
  return () => data.subscription.unsubscribe();
}

export function useAuthUser(): AuthUser {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
}
