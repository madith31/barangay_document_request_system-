import { useCallback } from "react";
import { Link } from "react-router";
import { PageHeader } from "../components/PageHeader";
import { Pagination } from "../components/Pagination";
import { RequestTable } from "../components/RequestTable";
import { SearchBox } from "../components/SearchBox";
import { EmptyState, ErrorMessage, Loading } from "../components/StateMessages";
import { useListParams, usePageInRange } from "../hooks/useListParams";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import { REQUEST_STATUSES } from "../types";

export function RequestListPage() {
  const { page, get, setFilter, setPage, clear } = useListParams();
  const search = get("search");
  const status = get("status");
  const documentTypeId = get("documentTypeId");
  const filtered = Boolean(search || status || documentTypeId);

  const load = useCallback(
    () => api.requests.list({ page, search, status, documentTypeId }),
    [page, search, status, documentTypeId],
  );
  const { data, loading, error, reload } = useLoad(load);
  usePageInRange(data?.pagination.totalPages);

  const loadTypes = useCallback(() => api.documentTypes.list({ limit: 100 }), []);
  const types = useLoad(loadTypes);

  return (
    <>
      <PageHeader title="Requests">
        <Link className="button button-primary" to="/requests/new">
          New request
        </Link>
      </PageHeader>
      <div className="filters" role="search">
        <SearchBox label="Search" placeholder="Reference no., resident, or purpose" value={search} onSearch={(v) => setFilter("search", v)} />
        <label className="filter">
          <span>Status</span>
          <select value={status} onChange={(event) => setFilter("status", event.target.value)}>
            <option value="">All statuses</option>
            {REQUEST_STATUSES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="filter">
          <span>Document</span>
          <select value={documentTypeId} onChange={(event) => setFilter("documentTypeId", event.target.value)}>
            <option value="">All documents</option>
            {types.data?.data.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        {filtered && (
          <button type="button" className="button" onClick={clear}>
            Clear filters
          </button>
        )}
      </div>
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && loading && <Loading label="Loading requests" />}
      {data && data.pagination.total === 0 && (
        <EmptyState title={filtered ? "No requests match" : "No requests yet"}>
          <p>{filtered ? "Try another search or clear the filters." : "Select New request to record the first one."}</p>
        </EmptyState>
      )}
      {data && data.data.length > 0 && (
        <div aria-busy={loading}>
          <RequestTable requests={data.data} />
          <Pagination pagination={data.pagination} noun="request" onChange={setPage} />
        </div>
      )}
    </>
  );
}
