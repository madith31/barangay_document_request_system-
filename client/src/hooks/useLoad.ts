import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../services/api";

interface LoadState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Loads data when the page opens and again whenever `load` changes.
 * Wrap `load` in useCallback and list the values it uses, e.g. the page number.
 * Call `reload` after a create, update, or delete to show the saved data.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ data: null, loading: true, error: null });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // A slow, outdated answer must not replace a newer one
    let current = true;
    setState((previous) => ({ ...previous, loading: true, error: null }));
    load()
      .then((data) => {
        if (current) setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (current) setState({ data: null, loading: false, error: errorMessage(error) });
      });
    return () => {
      current = false;
    };
  }, [load, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  return { ...state, reload };
}
