import type { Paginated } from "../types/api.js";

/** Builds a "contains" pattern for LIKE, so a typed % or _ is matched literally. */
export function likePattern(search: string): string {
  return `%${search.replace(/[\\%_]/g, "\\$&")}%`;
}

export function toPage<T>(data: T[], total: number, page: number, limit: number): Paginated<T> {
  return {
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}
