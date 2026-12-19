import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db.js";
import type { DocumentTypeBody, DocumentTypeQuery } from "../schemas/documentTypeSchemas.js";
import type { Paginated } from "../types/api.js";
import type { DocumentType } from "../types/entities.js";
import { likePattern, toPage } from "../utils/query.js";

// MySQL stores BOOLEAN as 0 or 1, so a row differs from the entity in that one column
type DocumentTypeRow = Omit<DocumentType, "isActive"> & { isActive: number } & RowDataPacket;
type CountRow = { total: number } & RowDataPacket;

const SELECT_DOCUMENT_TYPE = `
  SELECT t.id,
         t.name,
         t.description,
         t.requirements,
         t.fee,
         t.processing_days AS processingDays,
         t.is_active       AS isActive,
         (SELECT COUNT(*) FROM document_requests q WHERE q.document_type_id = t.id) AS requestCount,
         t.created_at      AS createdAt,
         t.updated_at      AS updatedAt
    FROM document_types t`;

const toDocumentType = (row: DocumentTypeRow): DocumentType => ({ ...row, isActive: row.isActive === 1 });

const toValues = (body: DocumentTypeBody) => [
  body.name,
  body.description,
  body.requirements,
  body.fee,
  body.processingDays,
  body.isActive,
];

export async function findDocumentTypes(query: DocumentTypeQuery): Promise<Paginated<DocumentType>> {
  const { page, limit, search, active } = query;

  const conditions = ["t.name LIKE ?"];
  const values: (string | number | boolean)[] = [likePattern(search)];
  if (active !== undefined) {
    conditions.push("t.is_active = ?");
    values.push(active === "true");
  }
  const where = `WHERE ${conditions.join(" AND ")}`;

  const [counts] = await pool.query<CountRow[]>(`SELECT COUNT(*) AS total FROM document_types t ${where}`, values);
  const [rows] = await pool.query<DocumentTypeRow[]>(
    `${SELECT_DOCUMENT_TYPE} ${where} ORDER BY t.name LIMIT ? OFFSET ?`,
    [...values, limit, (page - 1) * limit],
  );

  return toPage(rows.map(toDocumentType), counts[0]?.total ?? 0, page, limit);
}

export async function findDocumentTypeById(id: number): Promise<DocumentType | undefined> {
  const [rows] = await pool.query<DocumentTypeRow[]>(`${SELECT_DOCUMENT_TYPE} WHERE t.id = ?`, [id]);
  return rows[0] && toDocumentType(rows[0]);
}

export async function insertDocumentType(body: DocumentTypeBody): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO document_types (name, description, requirements, fee, processing_days, is_active)
     VALUES (?, ?, ?, ?, ?, ?)`,
    toValues(body),
  );
  return result.insertId;
}

export async function updateDocumentType(id: number, body: DocumentTypeBody): Promise<void> {
  await pool.query(
    `UPDATE document_types
        SET name = ?, description = ?, requirements = ?, fee = ?, processing_days = ?, is_active = ?
      WHERE id = ?`,
    [...toValues(body), id],
  );
}

export async function deleteDocumentType(id: number): Promise<void> {
  await pool.query("DELETE FROM document_types WHERE id = ?", [id]);
}
