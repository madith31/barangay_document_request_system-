import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db.js";
import type { ResidentBody, ResidentQuery } from "../schemas/residentSchemas.js";
import type { Paginated } from "../types/api.js";
import type { Resident } from "../types/entities.js";
import { likePattern, toPage } from "../utils/query.js";

type ResidentRow = Resident & RowDataPacket;
type CountRow = { total: number } & RowDataPacket;

const SELECT_RESIDENT = `
  SELECT r.id,
         r.first_name     AS firstName,
         r.middle_name    AS middleName,
         r.last_name      AS lastName,
         r.birth_date     AS birthDate,
         r.sex,
         r.civil_status   AS civilStatus,
         r.address,
         r.purok,
         r.contact_number AS contactNumber,
         r.email,
         (SELECT COUNT(*) FROM document_requests q WHERE q.resident_id = r.id) AS requestCount,
         r.created_at     AS createdAt,
         r.updated_at     AS updatedAt
    FROM residents r`;

const toValues = (body: ResidentBody) => [
  body.firstName,
  body.middleName,
  body.lastName,
  body.birthDate,
  body.sex,
  body.civilStatus,
  body.address,
  body.purok,
  body.contactNumber,
  body.email,
];

export async function findResidents(query: ResidentQuery): Promise<Paginated<Resident>> {
  const { page, limit, search } = query;
  const pattern = likePattern(search);

  const where = `
    WHERE CONCAT_WS(' ', r.first_name, r.middle_name, r.last_name) LIKE ?
       OR CONCAT(r.first_name, ' ', r.last_name) LIKE ?
       OR CONCAT(r.last_name, ', ', r.first_name) LIKE ?
       OR r.purok LIKE ?
       OR r.contact_number LIKE ?`;
  const values = [pattern, pattern, pattern, pattern, pattern];

  const [counts] = await pool.query<CountRow[]>(`SELECT COUNT(*) AS total FROM residents r ${where}`, values);
  const [rows] = await pool.query<ResidentRow[]>(
    `${SELECT_RESIDENT} ${where} ORDER BY r.last_name, r.first_name, r.id LIMIT ? OFFSET ?`,
    [...values, limit, (page - 1) * limit],
  );

  return toPage<Resident>(rows, counts[0]?.total ?? 0, page, limit);
}

export async function findResidentById(id: number): Promise<Resident | undefined> {
  const [rows] = await pool.query<ResidentRow[]>(`${SELECT_RESIDENT} WHERE r.id = ?`, [id]);
  return rows[0];
}

export async function insertResident(body: ResidentBody): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO residents
       (first_name, middle_name, last_name, birth_date, sex, civil_status, address, purok, contact_number, email)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    toValues(body),
  );
  return result.insertId;
}

export async function updateResident(id: number, body: ResidentBody): Promise<void> {
  await pool.query(
    `UPDATE residents
        SET first_name = ?, middle_name = ?, last_name = ?, birth_date = ?, sex = ?, civil_status = ?,
            address = ?, purok = ?, contact_number = ?, email = ?
      WHERE id = ?`,
    [...toValues(body), id],
  );
}

export async function deleteResident(id: number): Promise<void> {
  await pool.query("DELETE FROM residents WHERE id = ?", [id]);
}
