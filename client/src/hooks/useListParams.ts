import { useEffect } from "react";
import { useSearchParams } from "react-router";

/** Reads ?page= as a whole number of at least 1, so a typed "-2" or "abc" still works. */
const readPage = (params: URLSearchParams) => Math.max(1, Math.floor(Number(params.get("page")))) || 1;

/** Keeps search, filters, and page number in the address bar, so a refresh keeps them. */
export function useListParams() {
  const [params, setParams] = useSearchParams();

  const get = (name: string) => params.get(name) ?? "";

  /** Changing a search or filter goes back to page 1. */
  function setFilter(name: string, value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(name, value);
        else next.delete(name);
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }

  function setPage(page: number) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("page", String(page));
      return next;
    });
  }

  return {
    page: readPage(params),
    get,
    setFilter,
    setPage,
    clear: () => setParams({}, { replace: true }),
  };
}

/**
 * Moves back to the last page when the current one no longer exists, for example after
 * deleting the only record on the last page. Without this the list would look empty.
 */
export function usePageInRange(totalPages: number | undefined) {
  const [params, setParams] = useSearchParams();
  const page = readPage(params);

  useEffect(() => {
    if (totalPages === undefined || page <= totalPages) return;
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (totalPages > 1) next.set("page", String(totalPages));
        else next.delete("page");
        return next;
      },
      { replace: true },
    );
  }, [page, totalPages, setParams]);
}
