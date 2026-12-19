export const SEXES = ["Male", "Female"] as const;
export type Sex = (typeof SEXES)[number];

export const CIVIL_STATUSES = ["Single", "Married", "Widowed", "Separated"] as const;
export type CivilStatus = (typeof CIVIL_STATUSES)[number];

export const REQUEST_STATUSES = ["Pending", "Processing", "Ready", "Released", "Rejected"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export interface Resident {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  /** YYYY-MM-DD */
  birthDate: string;
  sex: Sex;
  civilStatus: CivilStatus;
  address: string;
  purok: string;
  contactNumber: string;
  email: string | null;
  /** How many document requests this resident has made */
  requestCount: number;
  createdAt: Date;
  updatedAt: Date;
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
  createdAt: Date;
  updatedAt: Date;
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
  requestedAt: Date;
  releasedAt: Date | null;
  updatedAt: Date;
}
