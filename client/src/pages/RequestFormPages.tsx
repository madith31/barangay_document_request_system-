import { useCallback } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { DocumentRequestForm } from "../components/DocumentRequestForm";
import { PageHeader } from "../components/PageHeader";
import { ErrorMessage, Loading } from "../components/StateMessages";
import { useToast } from "../components/Toast";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import { fullName } from "../utils/format";

export function NewRequestPage() {
  const navigate = useNavigate();
  const toast = useToast();

  // /requests/new?residentId=5 opens the form with that resident already chosen
  const [params] = useSearchParams();
  const residentId = params.get("residentId");
  const load = useCallback(async () => {
    if (!residentId) return { resident: undefined };
    const resident = await api.residents.get(residentId);
    return { resident: { id: resident.id, name: fullName(resident) } };
  }, [residentId]);
  const { data, error, reload } = useLoad(load);

  return (
    <div className="narrow">
      <PageHeader title="New request" back={{ to: "/requests", label: "All requests" }} />
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && !error && <Loading label="Loading the form" />}
      {data && (
        <DocumentRequestForm
          resident={data.resident}
          submitLabel="Save request"
          cancelTo="/requests"
          onSubmit={async (body) => {
            const request = await api.requests.create(body);
            toast(`Request saved as ${request.referenceNo}.`);
            navigate(`/requests/${request.id}`);
          }}
        />
      )}
    </div>
  );
}

export function EditRequestPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const load = useCallback(() => api.requests.get(id), [id]);
  const { data: request, error, reload } = useLoad(load);

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!request) return <Loading label="Loading the request" />;

  const detailsPath = `/requests/${request.id}`;
  return (
    <div className="narrow">
      <PageHeader title={`Edit ${request.referenceNo}`} back={{ to: detailsPath, label: "Back to the request" }} />
      <DocumentRequestForm
        request={request}
        submitLabel="Save changes"
        cancelTo={detailsPath}
        onSubmit={async (body) => {
          await api.requests.update(request.id, body);
          toast("Changes saved.");
          navigate(detailsPath);
        }}
      />
    </div>
  );
}
