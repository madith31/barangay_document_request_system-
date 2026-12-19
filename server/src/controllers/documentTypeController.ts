import type { Request, Response } from "express";
import * as documentTypes from "../repositories/documentTypeRepository.js";
import { parseId } from "../schemas/common.js";
import { documentTypeBodySchema, documentTypeQuerySchema } from "../schemas/documentTypeSchemas.js";
import type { Paginated } from "../types/api.js";
import type { DocumentType } from "../types/entities.js";
import { HttpError } from "../utils/HttpError.js";
import { mysqlErrorCode } from "../utils/mysqlErrors.js";

async function getDocumentTypeOr404(id: number): Promise<DocumentType> {
  const documentType = await documentTypes.findDocumentTypeById(id);
  if (!documentType) throw new HttpError(404, `Document type ${id} was not found.`);
  return documentType;
}

/** Turns the database's "duplicate name" error into a validation error on the name field. */
async function rejectDuplicateName<T>(save: Promise<T>): Promise<T> {
  try {
    return await save;
  } catch (error) {
    if (mysqlErrorCode(error) === "ER_DUP_ENTRY") {
      throw new HttpError(400, "Some of the information is not valid.", {
        name: "A document type with this name already exists.",
      });
    }
    throw error;
  }
}

export async function listDocumentTypes(req: Request, res: Response<Paginated<DocumentType>>): Promise<void> {
  const query = documentTypeQuerySchema.parse(req.query);
  res.json(await documentTypes.findDocumentTypes(query));
}

export async function getDocumentType(req: Request, res: Response<DocumentType>): Promise<void> {
  const id = parseId(req.params);
  res.json(await getDocumentTypeOr404(id));
}

export async function createDocumentType(req: Request, res: Response<DocumentType>): Promise<void> {
  const body = documentTypeBodySchema.parse(req.body);
  const id = await rejectDuplicateName(documentTypes.insertDocumentType(body));
  res.status(201).json(await getDocumentTypeOr404(id));
}

export async function updateDocumentType(req: Request, res: Response<DocumentType>): Promise<void> {
  const id = parseId(req.params);
  const body = documentTypeBodySchema.parse(req.body);
  await getDocumentTypeOr404(id);
  await rejectDuplicateName(documentTypes.updateDocumentType(id, body));
  res.json(await getDocumentTypeOr404(id));
}

export async function deleteDocumentType(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params);
  await getDocumentTypeOr404(id);
  try {
    await documentTypes.deleteDocumentType(id);
  } catch (error) {
    if (mysqlErrorCode(error) === "ER_ROW_IS_REFERENCED_2") {
      throw new HttpError(409, "Residents have already requested this document. Mark it as not offered instead.");
    }
    throw error;
  }
  res.status(204).end();
}
