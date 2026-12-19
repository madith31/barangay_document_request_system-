import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db.js";
import type { DocumentRequestBody, DocumentRequestQuery } from "../schemas/documentRequestSchemas.js";
import type { Paginated } from "../types/api.js";
import type { DocumentRequest, RequestStatus } from "../types/entities.js";
import { likePattern, toPage } from "../utils/query.js";

type DocumentRequestRow = DocumentRequest & RowDataPacket;
type CountRow = { total: number } & RowDataPacket;

const FROM_REQUESTS = `
    FROM document_requests q
    JOIN residents r      ON r.id = q.resident_id
    JOIN document_types t ON t.id = q.document_type_id`;

const SELECT_REQUEST = `
  SELECT q.id,
         q.reference_no     AS referenceNo,
         q.resident_id      AS residentId,
         CONCAT(r.first_name, ' ', r.last_name) AS residentName,
         q.document_type_id AS documentTypeId,
         t.name             AS documentTypeName,
         q.purpose,
         q.copies,
         q.total_fee        AS totalFee,
         q.status,
         q.remarks,
         q.requested_at     AS requestedAt,
         q.released_at      AS releasedAt,
         q.updated_at       AS updatedAt
  ${FROM_REQUESTS}`;

export async function findDocumentRequests(query: DocumentRequestQuery): Promise<Paginated<DocumentRequest>> {
  const { page, limit, search, status, documentTypeId, residentId } = query;
  const pattern = likePattern(search);

  // Start with the search, then add one condition for each filter that was sent
  const conditions = ["(q.reference_no LIKE ? OR CONCAT(r.first_name, ' ', r.last_name) LIKE ? OR q.purpose LIKE ?)"];
  const values: (string | number)[] = [pattern, pattern, pattern];
  if (status) {
    conditions.push("q.status = ?");
    values.push(status);
  }
  if (documentTypeId) {
    conditions.push("q.document_type_id = ?");
    values.push(documentTypeId);
  }
  if (residentId) {
    conditions.push("q.resident_id = ?");
    values.push(residentId);
  }
  const where = `WHERE ${conditions.join(" AND ")}`;

  const [counts] = await pool.query<CountRow[]>(`SELECT COUNT(*) AS total ${FROM_REQUESTS} ${where}`, values);
  const [rows] = await pool.query<DocumentRequestRow[]>(
    `${SELECT_REQUEST} ${where} ORDER BY q.requested_at DESC, q.id DESC LIMIT ? OFFSET ?`,
    [...values, limit, (page - 1) * limit],
  );

  return toPage<DocumentRequest>(rows, counts[0]?.total ?? 0, page, limit);
}

export async function findLongestWaiting(limit: number): Promise<DocumentRequest[]> {
  const [rows] = await pool.query<DocumentRequestRow[]>(
    `${SELECT_REQUEST} WHERE q.status IN ('Pending', 'Processing') ORDER BY q.requested_at, q.id LIMIT ?`,
    [limit],
  );
  return rows;
}

export async function findDocumentRequestById(id: number): Promise<DocumentRequest | undefined> {
  const [rows] = await pool.query<DocumentRequestRow[]>(`${SELECT_REQUEST} WHERE q.id = ?`, [id]);
  return rows[0];
}

export async function insertDocumentRequest(body: DocumentRequestBody, totalFee: number): Promise<number> {
  // The reference number contains the new row's id, so this takes two statements.
  // The transaction makes sure both are saved, or neither is.
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query<ResultSetHeader>(
      `INSERT INTO document_requests (resident_id, document_type_id, purpose, copies, total_fee, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [body.residentId, body.documentTypeId, body.purpose, body.copies, totalFee, body.remarks],
    );
    const referenceNo = `BR-${new Date().getFullYear()}-${String(result.insertId).padStart(4, "0")}`;
    await connection.query("UPDATE document_requests SET reference_no = ? WHERE id = ?", [
      referenceNo,
      result.insertId,
    ]);
    await connection.commit();
    return result.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateDocumentRequest(id: number, body: DocumentRequestBody, totalFee: number): Promise<void> {
  await pool.query(
    `UPDATE document_requests
        SET resident_id = ?, document_type_id = ?, purpose = ?, copies = ?, total_fee = ?, remarks = ?
      WHERE id = ?`,
    [body.residentId, body.documentTypeId, body.purpose, body.copies, totalFee, body.remarks, id],
  );
}

export async function updateRequestStatus(id: number, status: RequestStatus, remarks: string | null): Promise<void> {
  // COALESCE keeps the earlier remarks when no new ones are sent
  await pool.query(
    `UPDATE document_requests
        SET status = ?,
            remarks = COALESCE(?, remarks),
            released_at = IF(? = 'Released', CURRENT_TIMESTAMP, NULL)
      WHERE id = ?`,
    [status, remarks, status, id],
  );
}

export async function deleteDocumentRequest(id: number): Promise<void> {
  await pool.query("DELETE FROM document_requests WHERE id = ?", [id]);
}
