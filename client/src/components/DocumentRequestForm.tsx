import { useCallback, useState } from "react";
import { useForm } from "../hooks/useForm";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import type { DocumentRequest, DocumentRequestBody } from "../types";
import { formatFee, fullName, plural } from "../utils/format";
import { collectErrors, maxLength, required, wholeNumber } from "../utils/validation";
import { FormActions } from "./FormActions";
import { SelectField, TextAreaField, TextField } from "./FormFields";
import { ResidentPicker } from "./ResidentPicker";
import { ErrorMessage, Loading } from "./StateMessages";

interface DocumentRequestFormProps {
  /** Leave out when creating a new request */
  request?: DocumentRequest;
  /** Already chosen when the form is opened from a resident's page */
  resident?: { id: number; name: string };
  submitLabel: string;
  cancelTo: string;
  onSubmit: (body: DocumentRequestBody) => Promise<void>;
}

interface FormValues {
  residentId: number | null;
  documentTypeId: string;
  purpose: string;
  copies: string;
  remarks: string;
}

function validate(values: FormValues) {
  return collectErrors<FormValues>({
    residentId: values.residentId ? undefined : "Choose a resident.",
    documentTypeId: values.documentTypeId ? undefined : "Choose a document.",
    purpose: required(values.purpose, "Purpose", 160),
    copies: wholeNumber(values.copies, "Copies", 1, 10),
    remarks: maxLength(values.remarks, "Remarks", 255),
  });
}

export function DocumentRequestForm({ request, resident, submitLabel, cancelTo, onSubmit }: DocumentRequestFormProps) {
  const loadTypes = useCallback(() => api.documentTypes.list({ limit: 100 }), []);
  const types = useLoad(loadTypes);
  const [residentName, setResidentName] = useState(request?.residentName ?? resident?.name ?? null);

  const { values, errors, formError, saving, formRef, setValue, handleSubmit } = useForm<FormValues>({
    initialValues: {
      residentId: request?.residentId ?? resident?.id ?? null,
      documentTypeId: String(request?.documentTypeId ?? ""),
      purpose: request?.purpose ?? "",
      copies: String(request?.copies ?? 1),
      remarks: request?.remarks ?? "",
    },
    validate,
    onSubmit: (form) =>
      onSubmit({
        residentId: Number(form.residentId),
        documentTypeId: Number(form.documentTypeId),
        purpose: form.purpose,
        copies: Number(form.copies),
        remarks: form.remarks,
      }),
  });

  if (types.error) return <ErrorMessage message={types.error} onRetry={types.reload} />;
  if (!types.data) return <Loading label="Loading the form" />;

  // Hide documents that are no longer offered, except the one this request already uses
  const offered = types.data.data.filter((type) => type.isActive || type.id === request?.documentTypeId);
  const selected = offered.find((type) => String(type.id) === values.documentTypeId);
  const copies = Number(values.copies);

  return (
    <form ref={formRef} className="panel form" onSubmit={handleSubmit} noValidate>
      <ResidentPicker
        selectedName={residentName}
        error={errors.residentId}
        onSelect={(picked) => {
          setValue("residentId", picked.id);
          setResidentName(fullName(picked));
        }}
        onClear={() => {
          setValue("residentId", null);
          setResidentName(null);
        }}
      />
      <SelectField
        label="Document"
        placeholder="Choose a document"
        options={offered.map((type) => ({ value: String(type.id), label: `${type.name} (${formatFee(type.fee)})` }))}
        value={values.documentTypeId}
        error={errors.documentTypeId}
        onChange={(v) => setValue("documentTypeId", v)}
      />
      {selected && (
        <dl className="document-note">
          <div>
            <dt>Bring</dt>
            <dd>{selected.requirements}</dd>
          </div>
          <div>
            <dt>Ready in</dt>
            <dd>{plural(selected.processingDays, "working day")}</dd>
          </div>
          <div>
            <dt>Total fee</dt>
            <dd>{copies >= 1 && copies <= 10 ? formatFee(selected.fee * copies) : "Enter the number of copies"}</dd>
          </div>
        </dl>
      )}
      <div className="form-grid">
        <TextField label="Purpose" hint="Example: Employment requirement" value={values.purpose} error={errors.purpose} onChange={(v) => setValue("purpose", v)} />
        <TextField label="Copies" inputMode="numeric" value={values.copies} error={errors.copies} onChange={(v) => setValue("copies", v)} />
      </div>
      <TextAreaField label="Remarks" optional value={values.remarks} error={errors.remarks} onChange={(v) => setValue("remarks", v)} />
      <FormActions submitLabel={submitLabel} saving={saving} cancelTo={cancelTo} error={formError} />
    </form>
  );
}
