import { z } from "zod";
import { REQUEST_STATUSES } from "../types/entities.js";
import { idSchema, optionalText, paginationFields, requiredText, searchField } from "./common.js";

const foreignKey = (message: string) => z.number({ error: message }).int(message).positive(message);

export const documentRequestBodySchema = z.object({
  residentId: foreignKey("Choose a resident."),
  documentTypeId: foreignKey("Choose a document."),
  purpose: requiredText("Purpose", 160),
  copies: z
    .number({ error: "Copies must be a number." })
    .int("Copies must be a whole number.")
    .min(1, "Request at least 1 copy.")
    .max(10, "Request 10 copies or fewer."),
  remarks: optionalText("Remarks", 255),
});

const statusSchema = z.enum(REQUEST_STATUSES, `Status must be one of: ${REQUEST_STATUSES.join(", ")}.`);

export const statusBodySchema = z
  .object({
    status: statusSchema,
    remarks: optionalText("Remarks", 255),
  })
  .refine((body) => body.status !== "Rejected" || body.remarks !== null, {
    path: ["remarks"],
    message: "Give the reason for rejecting this request.",
  });

export const documentRequestQuerySchema = z.object({
  ...paginationFields,
  search: searchField,
  status: statusSchema.optional(),
  documentTypeId: idSchema.optional(),
  residentId: idSchema.optional(),
});

export type DocumentRequestBody = z.infer<typeof documentRequestBodySchema>;
export type StatusBody = z.infer<typeof statusBodySchema>;
export type DocumentRequestQuery = z.infer<typeof documentRequestQuerySchema>;
