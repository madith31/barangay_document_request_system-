import { useId, type HTMLInputTypeAttribute, type ReactNode } from "react";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  optional?: boolean;
}

interface FieldShellProps extends Pick<FieldProps, "label" | "error" | "hint" | "optional"> {
  id: string;
  children: ReactNode;
}

/** The label, hint, and error message around every kind of field. */
function FieldShell({ id, label, error, hint, optional, children }: FieldShellProps) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {optional && <span className="optional"> (optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="hint" id={`${id}-note`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-error" id={`${id}-note`}>
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) => (error || hint ? `${id}-note` : undefined);

interface TextFieldProps extends FieldProps {
  type?: HTMLInputTypeAttribute;
  inputMode?: "numeric" | "decimal" | "tel";
  max?: string;
}

export function TextField({ value, onChange, type = "text", inputMode, max, ...shell }: TextFieldProps) {
  const id = useId();
  return (
    <FieldShell id={id} {...shell}>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(shell.error)}
        aria-describedby={describedBy(id, shell.error, shell.hint)}
      />
    </FieldShell>
  );
}

export function TextAreaField({ value, onChange, ...shell }: FieldProps) {
  const id = useId();
  return (
    <FieldShell id={id} {...shell}>
      <textarea
        id={id}
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(shell.error)}
        aria-describedby={describedBy(id, shell.error, shell.hint)}
      />
    </FieldShell>
  );
}

interface SelectFieldProps extends FieldProps {
  placeholder: string;
  options: readonly { value: string; label: string }[];
}

export function SelectField({ value, onChange, placeholder, options, ...shell }: SelectFieldProps) {
  const id = useId();
  return (
    <FieldShell id={id} {...shell}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(shell.error)}
        aria-describedby={describedBy(id, shell.error, shell.hint)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
