import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { PageHeader } from "../components/PageHeader";
import { ResidentForm } from "../components/ResidentForm";
import { ErrorMessage, Loading } from "../components/StateMessages";
import { useToast } from "../components/Toast";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import { fullName } from "../utils/format";

export function NewResidentPage() {
  const navigate = useNavigate();
  const toast = useToast();

  return (
    <div className="narrow">
      <PageHeader title="Add resident" back={{ to: "/residents", label: "All residents" }} />
      <ResidentForm
        submitLabel="Save resident"
        cancelTo="/residents"
        onSubmit={async (body) => {
          const resident = await api.residents.create(body);
          toast(`${fullName(resident)} saved.`);
          navigate(`/residents/${resident.id}`);
        }}
      />
    </div>
  );
}

export function EditResidentPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const load = useCallback(() => api.residents.get(id), [id]);
  const { data: resident, error, reload } = useLoad(load);

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!resident) return <Loading label="Loading the resident" />;

  const detailsPath = `/residents/${resident.id}`;
  return (
    <div className="narrow">
      <PageHeader title={`Edit ${fullName(resident)}`} back={{ to: detailsPath, label: "Back to the resident" }} />
      <ResidentForm
        resident={resident}
        submitLabel="Save changes"
        cancelTo={detailsPath}
        onSubmit={async (body) => {
          await api.residents.update(resident.id, body);
          toast("Changes saved.");
          navigate(detailsPath);
        }}
      />
    </div>
  );
}
