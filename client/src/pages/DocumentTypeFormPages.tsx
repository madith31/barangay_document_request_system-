import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { DocumentTypeForm } from "../components/DocumentTypeForm";
import { PageHeader } from "../components/PageHeader";
import { ErrorMessage, Loading } from "../components/StateMessages";
import { useToast } from "../components/Toast";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";

const back = { to: "/document-types", label: "All documents" };

export function NewDocumentTypePage() {
  const navigate = useNavigate();
  const toast = useToast();

  return (
    <div className="narrow">
      <PageHeader title="Add document" back={back} />
      <DocumentTypeForm
        submitLabel="Save document"
        onSubmit={async (body) => {
          const documentType = await api.documentTypes.create(body);
          toast(`${documentType.name} saved.`);
          navigate("/document-types");
        }}
      />
    </div>
  );
}

export function EditDocumentTypePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const load = useCallback(() => api.documentTypes.get(id), [id]);
  const { data: documentType, error, reload } = useLoad(load);

  if (error) return <ErrorMessage message={error} onRetry={reload} />;
  if (!documentType) return <Loading label="Loading the document" />;

  return (
    <div className="narrow">
      <PageHeader title={`Edit ${documentType.name}`} back={back} />
      <DocumentTypeForm
        documentType={documentType}
        submitLabel="Save changes"
        onSubmit={async (body) => {
          await api.documentTypes.update(documentType.id, body);
          toast("Changes saved.");
          navigate("/document-types");
        }}
      />
    </div>
  );
}
