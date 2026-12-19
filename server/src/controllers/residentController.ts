import type { Request, Response } from "express";
import * as residents from "../repositories/residentRepository.js";
import { parseId } from "../schemas/common.js";
import { residentBodySchema, residentQuerySchema } from "../schemas/residentSchemas.js";
import type { Paginated } from "../types/api.js";
import type { Resident } from "../types/entities.js";
import { HttpError } from "../utils/HttpError.js";
import { mysqlErrorCode } from "../utils/mysqlErrors.js";

async function getResidentOr404(id: number): Promise<Resident> {
  const resident = await residents.findResidentById(id);
  if (!resident) throw new HttpError(404, `Resident ${id} was not found.`);
  return resident;
}

export async function listResidents(req: Request, res: Response<Paginated<Resident>>): Promise<void> {
  const query = residentQuerySchema.parse(req.query);
  res.json(await residents.findResidents(query));
}

export async function getResident(req: Request, res: Response<Resident>): Promise<void> {
  const id = parseId(req.params);
  res.json(await getResidentOr404(id));
}

export async function createResident(req: Request, res: Response<Resident>): Promise<void> {
  const body = residentBodySchema.parse(req.body);
  const id = await residents.insertResident(body);
  res.status(201).json(await getResidentOr404(id));
}

export async function updateResident(req: Request, res: Response<Resident>): Promise<void> {
  const id = parseId(req.params);
  const body = residentBodySchema.parse(req.body);
  await getResidentOr404(id);
  await residents.updateResident(id, body);
  res.json(await getResidentOr404(id));
}

export async function deleteResident(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params);
  await getResidentOr404(id);
  try {
    await residents.deleteResident(id);
  } catch (error) {
    // The foreign key blocks the delete while requests still point to this resident
    if (mysqlErrorCode(error) === "ER_ROW_IS_REFERENCED_2") {
      throw new HttpError(409, "This resident still has document requests. Delete those requests first.");
    }
    throw error;
  }
  res.status(204).end();
}
