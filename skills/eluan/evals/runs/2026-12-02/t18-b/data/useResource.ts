import { useCallback, useEffect, useState } from "react";

export type Resource<T> =
  | { status: "loading" }
  | { status: "error"; retry: () => void }
  | { status: "ready"; data: T };

type Settled<T> = { token: string; outcome: { ok: true; data: T } | { ok: false } };

/**
 * Loads data for one region of a screen and reports which state it is in.
 *
 * `key` names the request and stands in for everything `load` reads: when it
 * changes, the region goes back to loading and `load` runs again.
 */
export function useResource<T>(key: string, load: () => Promise<T>): Resource<T> {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const token = `${key}#${attempt}`;

  useEffect(() => {
    let current = true;
    load().then(
      (data) => {
        if (current) setSettled({ token, outcome: { ok: true, data } });
      },
      () => {
        if (current) setSettled({ token, outcome: { ok: false } });
      },
    );
    return () => {
      current = false;
    };
    // `load` is a new function on every render; `token` is what identifies the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  if (!settled || settled.token !== token) return { status: "loading" };
  if (!settled.outcome.ok) return { status: "error", retry };
  return { status: "ready", data: settled.outcome.data };
}
