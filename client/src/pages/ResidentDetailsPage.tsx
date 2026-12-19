import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { DeleteButton } from "../components/DeleteButton";
import { PageHeader } from "../components/PageHeader";
import { Pagination } from "../components/Pagination";
import { RequestTable } from "../components/RequestTable";
import { EmptyState, ErrorMessage, Loading } from "../components/StateMessages";
import { useToast } from "../components/Toast";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import { formatBirthDate, fullName } from "../utils/format";

export function ResidentDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const load = useCallback(() => api.residents.get(id), [id]);
  const { data: resident, error, reload } = useLoad(load);

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!resident) return <Loading label="Loading the resident" />;

  const name = fullName(resident);
  return (
    <>
      <PageHeader title={name} back={{ to: "/residents", label: "All residents" }}>
        <Link className="button" to={`/residents/${resident.id}/edit`}>
          Edit
        </Link>
        <DeleteButton
          name={name}
          onDelete={() => api.residents.remove(resident.id)}
          onDeleted={() => {
            toast(`${name} deleted.`);
            navigate("/residents");
          }}
        />
      </PageHeader>
      <dl className="panel details">
        <div>
          <dt>Address</dt>
          <dd>
            {resident.address}, {resident.purok}
          </dd>
        </div>
        <div>
          <dt>Contact number</dt>
          <dd>{resident.contactNumber}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{resident.email ?? "None"}</dd>
        </div>
        <div>
          <dt>Birth date</dt>
          <dd>{formatBirthDate(resident.birthDate)}</dd>
        </div>
        <div>
          <dt>Sex</dt>
          <dd>{resident.sex}</dd>
        </div>
        <div>
          <dt>Civil status</dt>
          <dd>{resident.civilStatus}</dd>
        </div>
      </dl>
      <ResidentRequests residentId={resident.id} />
    </>
  );
}

function ResidentRequests({ residentId }: { residentId: number }) {
  const [page, setPage] = useState(1);
  const load = useCallback(() => api.requests.list({ residentId, page, limit: 5 }), [residentId, page]);
  const { data, loading, error, reload } = useLoad(load);

  return (
    <section className="related">
      <div className="section-header">
        <h2>Document requests</h2>
        <Link className="button button-primary" to={`/requests/new?residentId=${residentId}`}>
          New request
        </Link>
      </div>
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && loading && <Loading label="Loading requests" />}
      {data && data.data.length === 0 && (
        <EmptyState title="No requests yet">
          <p>Select New request to record one for this resident.</p>
        </EmptyState>
      )}
      {data && data.data.length > 0 && (
        <div aria-busy={loading}>
          <RequestTable requests={data.data} showResident={false} />
          {data.pagination.totalPages > 1 && (
            <Pagination pagination={data.pagination} noun="request" onChange={setPage} />
          )}
        </div>
      )}
    </section>
  );
}
