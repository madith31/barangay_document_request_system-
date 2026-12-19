import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, errorMessage } from "../services/api";
import type { FieldErrors } from "../utils/validation";

interface FormOptions<Values> {
  initialValues: Values;
  /** Client-side check. Returns an empty object when everything is valid. */
  validate: (values: Values) => FieldErrors<Values>;
  /** Saves the record. Errors thrown by the API are shown on the form. */
  onSubmit: (values: Values) => Promise<void>;
}

export function useForm<Values extends object>({ initialValues, validate, onSubmit }: FormOptions<Values>) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Move to the first field that needs fixing
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    }
  }, [errors]);

  function setValue<Field extends keyof Values>(field: Field, value: Values[Field]) {
    setValues((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const clientErrors = validate(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSaving(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setFormError(errorMessage(error));
      if (error instanceof ApiError) setErrors(error.fields as FieldErrors<Values>);
      setSaving(false);
    }
  }

  return { values, errors, formError, saving, formRef, setValue, handleSubmit };
}
