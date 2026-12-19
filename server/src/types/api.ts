import type { DocumentRequest, RequestStatus } from "./entities.js";

/** Every list endpoint answers with one page of records. */
export interface Paginated<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** Every failed request answers with this shape. */
export interface ApiErrorBody {
  error: {
    message: string;
    /** Field name -> what is wrong with it. Only present on validation errors. */
    fields?: Record<string, string>;
  };
}

export interface DashboardSummary {
  statusCounts: Record<RequestStatus, number>;
  totalResidents: number;
  totalRequests: number;
  feesCollected: number;
  popularDocuments: { id: number; name: string; requestCount: number }[];
  /** Unfinished requests, oldest first */
  waitingLongest: DocumentRequest[];
}
