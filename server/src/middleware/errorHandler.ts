import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import type { ApiErrorBody } from "../types/api.js";
import { HttpError } from "../utils/HttpError.js";
import { mysqlErrorCode } from "../utils/mysqlErrors.js";

/** mysql2 error codes that mean the database itself is unavailable, with what to check. */
const DATABASE_PROBLEMS: Record<string, string> = {
  ECONNREFUSED: "Cannot reach the database. Check that MySQL is running, for example in the XAMPP Control Panel.",
  ETIMEDOUT: "The database did not answer in time. Check that MySQL is running.",
  PROTOCOL_CONNECTION_LOST: "The connection to the database was lost. Try again.",
  ER_ACCESS_DENIED_ERROR: "The database refused the login. Check the user and password in DATABASE_URL in server/.env.",
  ER_BAD_DB_ERROR: "The database does not exist yet. Run npm run db:setup in the server folder.",
  ER_NO_SUCH_TABLE: "The database tables are missing. Run npm run db:setup in the server folder.",
};

/** True for errors that carry a 4xx status, as the body parser's errors do. */
function isClientError(error: unknown): error is Error & { status: number } {
  return (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 500
  );
}

/**
 * The only place in the API that writes an error response.
 * Express 5 sends every error here, including ones thrown in async controllers.
 * Express recognises error middleware by its four parameters, so _next must stay.
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response<ApiErrorBody>,
  _next: NextFunction,
): void {
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
      const field = issue.path.join(".") || "body";
      fields[field] ??= issue.message;
    }
    res.status(400).json({ error: { message: "Some of the information is not valid.", fields } });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({
      error: { message: error.message, ...(error.fields && { fields: error.fields }) },
    });
    return;
  }

  // express.json() throws a SyntaxError when the body is not valid JSON
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ error: { message: "The request body is not valid JSON." } });
    return;
  }

  // express.json() marks its other client errors with a 4xx status, e.g. 413 when the body is over 100 KB
  if (isClientError(error)) {
    const message =
      error.status === 413 ? "The request body is too large." : "The request body could not be read.";
    res.status(error.status).json({ error: { message } });
    return;
  }

  const databaseProblem = DATABASE_PROBLEMS[mysqlErrorCode(error) ?? ""];
  if (databaseProblem) {
    console.error(`Database: ${databaseProblem}`);
    res.status(503).json({ error: { message: databaseProblem } });
    return;
  }

  console.error(error);
  res.status(500).json({ error: { message: "Something went wrong on the server. Try again." } });
}
