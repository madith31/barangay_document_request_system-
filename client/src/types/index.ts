export const SEXES = ["Male", "Female"] as const;
export type Sex = (typeof SEXES)[number];

export const CIVIL_STATUSES = ["Single", "Married", "Widowed", "Separated"] as const;
export type CivilStatus = (typeof CIVIL_STATUSES)[number];

export const REQUEST_STATUSES = ["Pending", "Processing", "Ready", "Released", "Rejected"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

// Records. Dates are text here because JSON has no date type.

export interface Resident {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  birthDate: string;
  sex: Sex;
  civilStatus: CivilStatus;
  address: string;
  purok: string;
  contactNumber: string;
  email: string | null;
  requestCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentType {
  id: number;
  name: string;
  description: string;
  requirements: string;
  fee: number;
  processingDays: number;
  isActive: boolean;
  requestCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentRequest {
  id: number;
  referenceNo: string;
  residentId: number;
  residentName: string;
  documentTypeId: number;
  documentTypeName: string;
  purpose: string;
  copies: number;
  totalFee: number;
  status: RequestStatus;
  remarks: string | null;
  requestedAt: string;
  releasedAt: string | null;
  updatedAt: string;
}

// Request bodies

export interface ResidentBody {
  firstName: string;
  middleName: string;
  lastName: string;
  birthDate: string;
  sex: string;
  civilStatus: string;
  address: string;
  purok: string;
  contactNumber: string;
  email: string;
}

export interface DocumentTypeBody {
  name: string;
  description: string;
  requirements: string;
  fee: number;
  processingDays: number;
  isActive: boolean;
}

export interface DocumentRequestBody {
  residentId: number;
  documentTypeId: number;
  purpose: string;
  copies: number;
  remarks: string;
}

export interface StatusBody {
  status: RequestStatus;
  remarks?: string;
}

// Responses

export interface Paginated<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface ApiErrorBody {
  error: { message: string; fields?: Record<string, string> };
}

export interface DashboardSummary {
  statusCounts: Record<RequestStatus, number>;
  totalResidents: number;
  totalRequests: number;
  feesCollected: number;
  popularDocuments: { id: number; name: string; requestCount: number }[];
  waitingLongest: DocumentRequest[];
}
