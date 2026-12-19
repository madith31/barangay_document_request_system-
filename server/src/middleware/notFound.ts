import type { Request, Response } from "express";
import type { ApiErrorBody } from "../types/api.js";

export function notFound(req: Request, res: Response<ApiErrorBody>): void {
  res.status(404).json({ error: { message: `No endpoint matches ${req.method} ${req.path}.` } });
}
