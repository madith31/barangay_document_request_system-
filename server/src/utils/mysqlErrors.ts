/** Reads the error code from a mysql2 error, e.g. "ER_DUP_ENTRY". */
export function mysqlErrorCode(error: unknown): string | undefined {
  if (error instanceof Error && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return undefined;
}
