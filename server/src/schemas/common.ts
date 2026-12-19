import { z } from "zod";

/** Required text, trimmed, with a readable message. */
export const requiredText = (label: string, max: number) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

/** Optional text: blank, null and missing are all stored as null. */
export const optionalText = (label: string, max: number) =>
  z
    .string({ error: `${label} must be text.` })
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .nullish()
    .transform((value) => value || null);

export const idSchema = z.coerce
  .number({ error: "The ID must be a number." })
  .int("The ID must be a whole number.")
  .positive("The ID must be a positive number.");

/** Reads :id from the URL. Parsing it inside an object names the field "id" in the error. */
export const parseId = (params: unknown): number => z.object({ id: idSchema }).parse(params).id;

/** ?page= and ?limit=, shared by every list endpoint. */
export const paginationFields = {
  page: z.coerce
    .number({ error: "Page must be a number." })
    .int("Page must be a whole number.")
    .min(1, "Page must be 1 or higher.")
    .default(1),
  limit: z.coerce
    .number({ error: "Limit must be a number." })
    .int("Limit must be a whole number.")
    .min(1, "Limit must be 1 or higher.")
    .max(100, "Limit must be 100 or lower.")
    .default(10),
};

export const searchField = z.string().trim().max(100, "Search must be 100 characters or fewer.").default("");
