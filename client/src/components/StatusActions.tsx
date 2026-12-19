import { useState } from "react";
import { api, errorMessage } from "../services/api";
import type { DocumentRequest, RequestStatus } from "../types";
import { Dialog } from "./Dialog";
import { TextAreaField } from "./FormFields";
import { useToast } from "./Toast";

/** The normal next step for each status. The server enforces the same order. */
const NEXT_STEP: Partial<Record<RequestStatus, { status: RequestStatus; label: string }>> = {
  Pending: { status: "Processing", label: "Start processing" },
  Processing: { status: "Ready", label: "Mark as ready" },
  Ready: { status: "Released", label: "Release to resident" },
};

interface StatusActionsProps {
  request: DocumentRequest;
  onChanged: () => void;
}

export function StatusActions({ request, onChanged }: StatusActionsProps) {
  const toast = useToast();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = NEXT_STEP[request.status];
  const canReject = request.status === "Pending" || request.status === "Processing";
  if (!next) return null;

  async function changeStatus(status: RequestStatus, remarks?: string) {
    setSaving(true);
    setError(null);
    try {
      await api.requests.changeStatus(request.id, { status, remarks });
      setRejecting(false);
      toast(`${request.referenceNo} is now ${status.toLowerCase()}.`);
      onChanged();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="status-actions">
      <button type="button" className="button button-primary" disabled={saving} onClick={() => changeStatus(next.status)}>
        {next.label}
      </button>
      {canReject && (
        <button
          type="button"
          className="button"
          disabled={saving}
          onClick={() => {
            setError(null);
            setRejecting(true);
          }}
        >
          Reject
        </button>
      )}
      {error && !rejecting && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {rejecting && (
        <Dialog title={`Reject ${request.referenceNo}?`} onClose={() => setRejecting(false)}>
          <TextAreaField label="Reason" hint="The resident will ask why, so be specific." value={reason} error={error ?? undefined} onChange={setReason} />
          <div className="actions">
            <button type="button" className="button" onClick={() => setRejecting(false)}>
              Go back
            </button>
            <button
              type="button"
              className="button button-danger-solid"
              disabled={saving}
              onClick={() =>
                reason.trim() ? changeStatus("Rejected", reason) : setError("Give the reason for rejecting this request.")
              }
            >
              Reject request
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
