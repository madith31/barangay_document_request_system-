import { useCallback } from "react";
import { Link } from "react-router";
import { PageHeader } from "../components/PageHeader";
import { Pagination } from "../components/Pagination";
import { SearchBox } from "../components/SearchBox";
import { EmptyState, ErrorMessage, Loading } from "../components/StateMessages";
import { useListParams, usePageInRange } from "../hooks/useListParams";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";

export function ResidentListPage() {
  const { page, get, setFilter, setPage } = useListParams();
  const search = get("search");
  const load = useCallback(() => api.residents.list({ page, search }), [page, search]);
  const { data, loading, error, reload } = useLoad(load);
  usePageInRange(data?.pagination.totalPages);

  return (
    <>
      <PageHeader title="Residents">
        <Link className="button button-primary" to="/residents/new">
          Add resident
        </Link>
      </PageHeader>
      <div className="filters" role="search">
        <SearchBox label="Search" placeholder="Name, purok, or contact number" value={search} onSearch={(v) => setFilter("search", v)} />
      </div>
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && loading && <Loading label="Loading residents" />}
      {data && data.pagination.total === 0 && (
        <EmptyState title={search ? "No residents match" : "No residents yet"}>
          <p>{search ? "Check the spelling or try part of the name." : "Select Add resident to register the first one."}</p>
        </EmptyState>
      )}
      {data && data.data.length > 0 && (
        <div aria-busy={loading}>
          <table className="record-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Address</th>
                <th scope="col">Purok</th>
                <th scope="col">Contact number</th>
                <th scope="col" className="number">
                  Requests
                </th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((resident) => (
                <tr key={resident.id}>
                  <td data-label="Name">
                    <Link to={`/residents/${resident.id}`}>
                      {resident.lastName}, {resident.firstName}
                    </Link>
                  </td>
                  <td data-label="Address">{resident.address}</td>
                  <td data-label="Purok">{resident.purok}</td>
                  <td data-label="Contact number">{resident.contactNumber}</td>
                  <td data-label="Requests" className="number">
                    {resident.requestCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination pagination={data.pagination} noun="resident" onChange={setPage} />
        </div>
      )}
    </>
  );
}
