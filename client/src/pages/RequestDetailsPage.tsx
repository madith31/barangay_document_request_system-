import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { DeleteButton } from "../components/DeleteButton";
import { PageHeader } from "../components/PageHeader";
import { ErrorMessage, Loading } from "../components/StateMessages";
import { StatusActions } from "../components/StatusActions";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../components/Toast";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import { formatDateTime, formatFee } from "../utils/format";

export function RequestDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const load = useCallback(() => api.requests.get(id), [id]);
  const { data: request, error, reload } = useLoad(load);

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!request) return <Loading label="Loading the request" />;

  const editable = request.status === "Pending" || request.status === "Processing";

  return (
    <>
      <PageHeader title={request.documentTypeName} back={{ to: "/requests", label: "All requests" }}>
        {editable && (
          <Link className="button" to={`/requests/${request.id}/edit`}>
            Edit
          </Link>
        )}
        <DeleteButton
          name={request.referenceNo}
          onDelete={() => api.requests.remove(request.id)}
          onDeleted={() => {
            toast(`${request.referenceNo} deleted.`);
            navigate("/requests");
          }}
        />
      </PageHeader>
      <article className="stub">
        <dl className="details">
          <div>
            <dt>Resident</dt>
            <dd>
              <Link to={`/residents/${request.residentId}`}>{request.residentName}</Link>
            </dd>
          </div>
          <div>
            <dt>Purpose</dt>
            <dd>{request.purpose}</dd>
          </div>
          <div>
            <dt>Copies</dt>
            <dd>{request.copies}</dd>
          </div>
          <div>
            <dt>Requested</dt>
            <dd>{formatDateTime(request.requestedAt)}</dd>
          </div>
          {request.releasedAt && (
            <div>
              <dt>Released</dt>
              <dd>{formatDateTime(request.releasedAt)}</dd>
            </div>
          )}
          <div>
            <dt>Remarks</dt>
            <dd>{request.remarks ?? "None"}</dd>
          </div>
        </dl>
        <div className="stub-claim">
          <p className="stub-number">{request.referenceNo}</p>
          <p className="stub-fee">{formatFee(request.totalFee)}</p>
          <StatusBadge status={request.status} />
          <StatusActions request={request} onChanged={reload} />
        </div>
      </article>
    </>
  );
}
