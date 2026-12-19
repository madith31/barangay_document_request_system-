/** Error messages by field name. A field with no error is simply missing. */
export type FieldErrors<Values> = Partial<Record<keyof Values & string, string>>;

// Each rule returns an error message, or undefined when the value is fine.

export function required(value: string, label: string, max: number): string | undefined {
  const text = value.trim();
  if (!text) return `${label} is required.`;
  return maxLength(text, label, max);
}

export function maxLength(value: string, label: string, max: number): string | undefined {
  return value.trim().length > max ? `${label} must be ${max} characters or fewer.` : undefined;
}

export function wholeNumber(value: string, label: string, min: number, max: number): string | undefined {
  const number = Number(value);
  if (!value.trim() || !Number.isInteger(number) || number < min || number > max) {
    return `${label} must be a whole number from ${min} to ${max}.`;
  }
  return undefined;
}

export function mobileNumber(value: string): string | undefined {
  return /^09\d{9}$/.test(value.trim()) ? undefined : "Contact number must be 11 digits and start with 09.";
}

export function optionalEmail(value: string): string | undefined {
  const text = value.trim();
  return !text || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? undefined : "Email must look like name@example.com.";
}

/** Today's date as YYYY-MM-DD in the browser's time zone. */
function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/**
 * For YYYY-MM-DD values. Compares the text, not Date objects: new Date("YYYY-MM-DD") means
 * midnight UTC, which would reject today's date before 8 AM in the Philippines.
 */
export function pastDate(value: string, label: string): string | undefined {
  if (!value) return `${label} is required.`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${label} must be a real date.`;
  if (value < "1900-01-01") return `${label} must be 1900 or later.`;
  if (value > localToday()) return `${label} cannot be in the future.`;
  return undefined;
}

/** Drops the fields that passed, so an empty object means the form is valid. */
export function collectErrors<Values>(
  checks: Partial<Record<keyof Values & string, string | undefined>>,
): FieldErrors<Values> {
  const errors: FieldErrors<Values> = {};
  for (const field of Object.keys(checks) as (keyof Values & string)[]) {
    if (checks[field]) errors[field] = checks[field];
  }
  return errors;
}
