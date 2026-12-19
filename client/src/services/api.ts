import type {
  ApiErrorBody,
  DashboardSummary,
  DocumentRequest,
  DocumentRequestBody,
  DocumentType,
  DocumentTypeBody,
  Paginated,
  Resident,
  ResidentBody,
  StatusBody,
} from "../types";

// Every call to the server goes through this file.

const BASE_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  /** HTTP status code, or 0 when the server could not be reached */
  readonly status: number;
  /** Field name -> message, for validation errors */
  readonly fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function request<T>(method: Method, path: string, body?: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check that it is running, then try again.");
  }

  if (!response.ok) {
    const errorBody: ApiErrorBody | null = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      errorBody?.error?.message ?? `The server answered with an error (${response.status}).`,
      errorBody?.error?.fields,
    );
  }

  // 204 No Content (a successful delete) has no body to read
  return response.status === 204 ? (undefined as T) : response.json();
}

type QueryParams = Record<string, string | number | boolean | undefined>;

/** Builds "?page=1&search=ana", leaving out empty values. */
function toQuery(params: QueryParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
}

interface RequestListParams extends ListParams {
  status?: string;
  documentTypeId?: string;
  residentId?: number;
}

export const api = {
  dashboard: () => request<DashboardSummary>("GET", "/dashboard"),

  residents: {
    list: (params: ListParams) => request<Paginated<Resident>>("GET", `/residents${toQuery({ ...params })}`),
    get: (id: string) => request<Resident>("GET", `/residents/${id}`),
    create: (body: ResidentBody) => request<Resident>("POST", "/residents", body),
    update: (id: number, body: ResidentBody) => request<Resident>("PUT", `/residents/${id}`, body),
    remove: (id: number) => request<void>("DELETE", `/residents/${id}`),
  },

  documentTypes: {
    list: (params: ListParams & { active?: boolean }) =>
      request<Paginated<DocumentType>>("GET", `/document-types${toQuery({ ...params })}`),
    get: (id: string) => request<DocumentType>("GET", `/document-types/${id}`),
    create: (body: DocumentTypeBody) => request<DocumentType>("POST", "/document-types", body),
    update: (id: number, body: DocumentTypeBody) => request<DocumentType>("PUT", `/document-types/${id}`, body),
    remove: (id: number) => request<void>("DELETE", `/document-types/${id}`),
  },

  requests: {
    list: (params: RequestListParams) =>
      request<Paginated<DocumentRequest>>("GET", `/requests${toQuery({ ...params })}`),
    get: (id: string) => request<DocumentRequest>("GET", `/requests/${id}`),
    create: (body: DocumentRequestBody) => request<DocumentRequest>("POST", "/requests", body),
    update: (id: number, body: DocumentRequestBody) => request<DocumentRequest>("PUT", `/requests/${id}`, body),
    changeStatus: (id: number, body: StatusBody) => request<DocumentRequest>("PATCH", `/requests/${id}/status`, body),
    remove: (id: number) => request<void>("DELETE", `/requests/${id}`),
  },
};

/** Text to show for any caught error. */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}
