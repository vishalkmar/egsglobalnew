import { useEffect, useState } from "react";
import { getCurrentUser, type SessionUser } from "@/lib/http";

/** Logged-in user (from the server session cookie). Never reads tokens from storage. */
export default function useUserPrefill() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((u) => alive && setUser(u))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return { user, loading };
}
