import { z } from "zod";
import { CIVIL_STATUSES, SEXES } from "../types/entities.js";
import { optionalText, paginationFields, requiredText, searchField } from "./common.js";

/**
 * Today's date as YYYY-MM-DD in the server's time zone.
 * new Date("YYYY-MM-DD") means midnight UTC, which is 8 AM in the Philippines,
 * so comparing Date objects would reject a birth date of today in the early morning.
 */
function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export const residentBodySchema = z.object({
  firstName: requiredText("First name", 60),
  middleName: optionalText("Middle name", 60),
  lastName: requiredText("Last name", 60),
  birthDate: z.iso
    .date("Birth date must be a real date in YYYY-MM-DD format.")
    .refine((value) => value >= "1900-01-01", "Birth date must be 1900 or later.")
    .refine((value) => value <= localToday(), "Birth date cannot be in the future."),
  sex: z.enum(SEXES, "Choose Male or Female."),
  civilStatus: z.enum(CIVIL_STATUSES, `Civil status must be one of: ${CIVIL_STATUSES.join(", ")}.`),
  address: requiredText("Address", 160),
  purok: requiredText("Purok", 40),
  contactNumber: z
    .string({ error: "Contact number is required." })
    .trim()
    .regex(/^09\d{9}$/, "Contact number must be 11 digits and start with 09."),
  email: optionalText("Email", 120).refine(
    (value) => value === null || z.email().safeParse(value).success,
    "Email must look like name@example.com.",
  ),
});

export const residentQuerySchema = z.object({
  ...paginationFields,
  search: searchField,
});

export type ResidentBody = z.infer<typeof residentBodySchema>;
export type ResidentQuery = z.infer<typeof residentQuerySchema>;
