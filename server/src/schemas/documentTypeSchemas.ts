import { z } from "zod";
import { paginationFields, requiredText, searchField } from "./common.js";

export const documentTypeBodySchema = z.object({
  name: requiredText("Name", 80),
  description: requiredText("Description", 255),
  requirements: requiredText("Requirements", 255),
  fee: z
    .number({ error: "Fee must be a number." })
    .min(0, "Fee cannot be negative.")
    .max(9999, "Fee must be 9,999 or lower.")
    .refine((value) => Number(value.toFixed(2)) === value, "Fee can have at most 2 decimal places."),
  processingDays: z
    .number({ error: "Processing days must be a number." })
    .int("Processing days must be a whole number.")
    .min(1, "Processing days must be at least 1.")
    .max(60, "Processing days must be 60 or fewer."),
  isActive: z.boolean({ error: "Active must be true or false." }).default(true),
});

export const documentTypeQuerySchema = z.object({
  ...paginationFields,
  search: searchField,
  /** ?active=true returns only the types residents can request now */
  active: z.enum(["true", "false"], "Active must be true or false.").optional(),
});

export type DocumentTypeBody = z.infer<typeof documentTypeBodySchema>;
export type DocumentTypeQuery = z.infer<typeof documentTypeQuerySchema>;
