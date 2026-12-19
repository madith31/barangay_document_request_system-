import type { Request, Response } from "express";
import * as requests from "../repositories/documentRequestRepository.js";
import { findDocumentTypeById } from "../repositories/documentTypeRepository.js";
import { findResidentById } from "../repositories/residentRepository.js";
import { parseId } from "../schemas/common.js";
import {
  documentRequestBodySchema,
  documentRequestQuerySchema,
  statusBodySchema,
  type DocumentRequestBody,
} from "../schemas/documentRequestSchemas.js";
import type { Paginated } from "../types/api.js";
import type { DocumentRequest, RequestStatus } from "../types/entities.js";
import { HttpError } from "../utils/HttpError.js";

/** Which statuses a request can move to from its current one. */
const NEXT_STATUSES: Record<RequestStatus, RequestStatus[]> = {
  Pending: ["Processing", "Rejected"],
  Processing: ["Ready", "Rejected"],
  Ready: ["Released"],
  Released: [],
  Rejected: [],
};

async function getRequestOr404(id: number): Promise<DocumentRequest> {
  const request = await requests.findDocumentRequestById(id);
  if (!request) throw new HttpError(404, `Document request ${id} was not found.`);
  return request;
}

/** Checks that both related records exist, then works out the fee. */
async function calculateFee(body: DocumentRequestBody, currentTypeId?: number): Promise<number> {
  const [resident, documentType] = await Promise.all([
    findResidentById(body.residentId),
    findDocumentTypeById(body.documentTypeId),
  ]);

  const fields: Record<string, string> = {};
  if (!resident) {
    fields.residentId = "This resident does not exist.";
  }
  if (!documentType) {
    fields.documentTypeId = "This document type does not exist.";
  } else if (!documentType.isActive && documentType.id !== currentTypeId) {
    fields.documentTypeId = "This document is not offered right now.";
  }

  if (!documentType || Object.keys(fields).length > 0) {
    throw new HttpError(400, "Some of the information is not valid.", fields);
  }
  return documentType.fee * body.copies;
}

export async function listRequests(req: Request, res: Response<Paginated<DocumentRequest>>): Promise<void> {
  const query = documentRequestQuerySchema.parse(req.query);
  res.json(await requests.findDocumentRequests(query));
}

export async function getRequest(req: Request, res: Response<DocumentRequest>): Promise<void> {
  const id = parseId(req.params);
  res.json(await getRequestOr404(id));
}

export async function createRequest(req: Request, res: Response<DocumentRequest>): Promise<void> {
  const body = documentRequestBodySchema.parse(req.body);
  const totalFee = await calculateFee(body);
  const id = await requests.insertDocumentRequest(body, totalFee);
  res.status(201).json(await getRequestOr404(id));
}

export async function updateRequest(req: Request, res: Response<DocumentRequest>): Promise<void> {
  const id = parseId(req.params);
  const body = documentRequestBodySchema.parse(req.body);
  const current = await getRequestOr404(id);

  if (current.status !== "Pending" && current.status !== "Processing") {
    throw new HttpError(409, `A ${current.status.toLowerCase()} request can no longer be edited.`);
  }

  const totalFee = await calculateFee(body, current.documentTypeId);
  await requests.updateDocumentRequest(id, body, totalFee);
  res.json(await getRequestOr404(id));
}

export async function changeStatus(req: Request, res: Response<DocumentRequest>): Promise<void> {
  const id = parseId(req.params);
  const body = statusBodySchema.parse(req.body);
  const current = await getRequestOr404(id);

  if (!NEXT_STATUSES[current.status].includes(body.status)) {
    throw new HttpError(409, `A ${current.status.toLowerCase()} request cannot be changed to ${body.status.toLowerCase()}.`);
  }

  await requests.updateRequestStatus(id, body.status, body.remarks);
  res.json(await getRequestOr404(id));
}

export async function deleteRequest(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params);
  await getRequestOr404(id);
  await requests.deleteDocumentRequest(id);
  res.status(204).end();
}
