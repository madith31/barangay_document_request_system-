import { Link } from "react-router";

interface FormActionsProps {
  submitLabel: string;
  saving: boolean;
  cancelTo: string;
  error: string | null;
}

export function FormActions({ submitLabel, saving, cancelTo, error }: FormActionsProps) {
  return (
    <div className="form-actions">
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        <Link className="button" to={cancelTo}>
          Cancel
        </Link>
      </div>
    </div>
  );
}
