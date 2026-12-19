import { useCallback } from "react";
import { Link } from "react-router";
import { DeleteButton } from "../components/DeleteButton";
import { PageHeader } from "../components/PageHeader";
import { Pagination } from "../components/Pagination";
import { SearchBox } from "../components/SearchBox";
import { EmptyState, ErrorMessage, Loading } from "../components/StateMessages";
import { useToast } from "../components/Toast";
import { useListParams, usePageInRange } from "../hooks/useListParams";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import { formatFee, plural } from "../utils/format";

export function DocumentTypeListPage() {
  const toast = useToast();
  const { page, get, setFilter, setPage } = useListParams();
  const search = get("search");
  const load = useCallback(() => api.documentTypes.list({ page, search }), [page, search]);
  const { data, loading, error, reload } = useLoad(load);
  usePageInRange(data?.pagination.totalPages);

  return (
    <>
      <PageHeader title="Documents" description="What residents can request, with fees and requirements.">
        <Link className="button button-primary" to="/document-types/new">
          Add document
        </Link>
      </PageHeader>
      <div className="filters" role="search">
        <SearchBox label="Search" placeholder="Document name" value={search} onSearch={(v) => setFilter("search", v)} />
      </div>
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && loading && <Loading label="Loading documents" />}
      {data && data.pagination.total === 0 && (
        <EmptyState title={search ? "No documents match" : "No documents yet"}>
          <p>{search ? "Try a shorter search." : "Select Add document to set up the first one."}</p>
        </EmptyState>
      )}
      {data && data.data.length > 0 && (
        <div aria-busy={loading}>
          <ul className="document-list">
            {data.data.map((type) => (
              <li key={type.id}>
                <div className="document-main">
                  <h2>
                    {type.name}
                    {!type.isActive && <span className="not-offered">Not offered</span>}
                  </h2>
                  <p>{type.description}</p>
                  <p className="hint">Bring: {type.requirements}</p>
                </div>
                <div className="document-facts">
                  <strong>{formatFee(type.fee)}</strong>
                  <span>{plural(type.processingDays, "working day")}</span>
                  <Link to={`/requests?documentTypeId=${type.id}`}>{plural(type.requestCount, "request")}</Link>
                </div>
                <div className="actions">
                  <Link className="button" to={`/document-types/${type.id}/edit`} aria-label={`Edit ${type.name}`}>
                    Edit
                  </Link>
                  <DeleteButton
                    name={type.name}
                    onDelete={() => api.documentTypes.remove(type.id)}
                    onDeleted={() => {
                      toast(`${type.name} deleted.`);
                      reload();
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <Pagination pagination={data.pagination} noun="document" onChange={setPage} />
        </div>
      )}
    </>
  );
}
