import type { RowDataPacket } from "mysql2";
import { pool } from "../config/db.js";
import type { DashboardSummary } from "../types/api.js";
import type { RequestStatus } from "../types/entities.js";
import { findLongestWaiting } from "./documentRequestRepository.js";

type StatusRow = { status: RequestStatus; total: number } & RowDataPacket;
type TotalsRow = { totalResidents: number; totalRequests: number; feesCollected: number } & RowDataPacket;
type PopularRow = DashboardSummary["popularDocuments"][number] & RowDataPacket;

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [[statusRows], [totalsRows], [popularDocuments], waitingLongest] = await Promise.all([
    pool.query<StatusRow[]>("SELECT status, COUNT(*) AS total FROM document_requests GROUP BY status"),
    pool.query<TotalsRow[]>(
      `SELECT (SELECT COUNT(*) FROM residents)         AS totalResidents,
              (SELECT COUNT(*) FROM document_requests) AS totalRequests,
              (SELECT COALESCE(SUM(total_fee), 0) FROM document_requests WHERE status = 'Released') AS feesCollected`,
    ),
    pool.query<PopularRow[]>(
      `SELECT t.id, t.name, COUNT(q.id) AS requestCount
         FROM document_types t
         JOIN document_requests q ON q.document_type_id = t.id
        GROUP BY t.id, t.name
        ORDER BY requestCount DESC, t.name
        LIMIT 5`,
    ),
    findLongestWaiting(5),
  ]);

  // GROUP BY skips statuses with no requests, so start every count at 0
  const statusCounts: Record<RequestStatus, number> = {
    Pending: 0,
    Processing: 0,
    Ready: 0,
    Released: 0,
    Rejected: 0,
  };
  for (const row of statusRows) {
    statusCounts[row.status] = row.total;
  }

  const totals = totalsRows[0];
  return {
    statusCounts,
    totalResidents: totals?.totalResidents ?? 0,
    totalRequests: totals?.totalRequests ?? 0,
    feesCollected: totals?.feesCollected ?? 0,
    popularDocuments,
    waitingLongest,
  };
}
