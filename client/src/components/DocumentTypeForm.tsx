import { useForm } from "../hooks/useForm";
import type { DocumentType, DocumentTypeBody } from "../types";
import { collectErrors, required, wholeNumber } from "../utils/validation";
import { FormActions } from "./FormActions";
import { TextAreaField, TextField } from "./FormFields";

interface DocumentTypeFormProps {
  documentType?: DocumentType;
  submitLabel: string;
  onSubmit: (body: DocumentTypeBody) => Promise<void>;
}

/** Number fields stay as text while the user types, then are converted on submit. */
interface FormValues {
  name: string;
  description: string;
  requirements: string;
  fee: string;
  processingDays: string;
  isActive: boolean;
}

function validate(values: FormValues) {
  const feeIsValid = /^\d{1,4}(\.\d{1,2})?$/.test(values.fee.trim()) && Number(values.fee) <= 9999;
  return collectErrors<FormValues>({
    name: required(values.name, "Name", 80),
    description: required(values.description, "Description", 255),
    requirements: required(values.requirements, "Requirements", 255),
    fee: feeIsValid ? undefined : "Fee must be an amount from 0 to 9999, such as 50 or 50.75.",
    processingDays: wholeNumber(values.processingDays, "Processing days", 1, 60),
  });
}

export function DocumentTypeForm({ documentType, submitLabel, onSubmit }: DocumentTypeFormProps) {
  const { values, errors, formError, saving, formRef, setValue, handleSubmit } = useForm<FormValues>({
    initialValues: {
      name: documentType?.name ?? "",
      description: documentType?.description ?? "",
      requirements: documentType?.requirements ?? "",
      fee: String(documentType?.fee ?? ""),
      processingDays: String(documentType?.processingDays ?? ""),
      isActive: documentType?.isActive ?? true,
    },
    validate,
    onSubmit: (form) => onSubmit({ ...form, fee: Number(form.fee), processingDays: Number(form.processingDays) }),
  });

  return (
    <form ref={formRef} className="panel form" onSubmit={handleSubmit} noValidate>
      <TextField label="Name" hint="Example: Barangay Clearance" value={values.name} error={errors.name} onChange={(v) => setValue("name", v)} />
      <TextAreaField label="Description" value={values.description} error={errors.description} onChange={(v) => setValue("description", v)} />
      <TextAreaField label="Requirements" hint="What the resident must bring" value={values.requirements} error={errors.requirements} onChange={(v) => setValue("requirements", v)} />
      <div className="form-grid">
        <TextField label="Fee per copy in pesos" inputMode="decimal" hint="Enter 0 if it is free" value={values.fee} error={errors.fee} onChange={(v) => setValue("fee", v)} />
        <TextField label="Processing days" inputMode="numeric" value={values.processingDays} error={errors.processingDays} onChange={(v) => setValue("processingDays", v)} />
      </div>
      <label className="checkbox">
        <input type="checkbox" checked={values.isActive} onChange={(event) => setValue("isActive", event.target.checked)} />
        Residents can request this document
      </label>
      <FormActions submitLabel={submitLabel} saving={saving} cancelTo="/document-types" error={formError} />
    </form>
  );
}
