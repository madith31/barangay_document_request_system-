import type { Request, Response } from "express";
import { getDashboardSummary } from "../repositories/dashboardRepository.js";
import type { DashboardSummary } from "../types/api.js";

export async function getDashboard(_req: Request, res: Response<DashboardSummary>): Promise<void> {
  res.json(await getDashboardSummary());
}
