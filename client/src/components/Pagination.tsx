import type { Paginated } from "../types";
import { plural } from "../utils/format";

interface PaginationProps {
  pagination: Paginated<unknown>["pagination"];
  /** What is being counted, e.g. "resident" */
  noun: string;
  onChange: (page: number) => void;
}

export function Pagination({ pagination, noun, onChange }: PaginationProps) {
  const { page, total, totalPages } = pagination;
  return (
    <nav className="pagination" aria-label="Pages">
      <p>
        {plural(total, noun)}, page {page} of {totalPages}
      </p>
      <button type="button" className="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <button type="button" className="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
