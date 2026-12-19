import { useState } from "react";
import { errorMessage } from "../services/api";
import { Dialog } from "./Dialog";

interface DeleteButtonProps {
  /** What will be deleted, e.g. "Maricel Dela Cruz" */
  name: string;
  onDelete: () => Promise<void>;
  /** Runs after the record is gone, e.g. to reload the list */
  onDeleted: () => void;
}

/** Asks for confirmation, deletes, and keeps the window open if the server refuses. */
export function DeleteButton({ name, onDelete, onDeleted }: DeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await onDelete();
      setOpen(false);
      onDeleted();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="button button-danger"
        aria-label={`Delete ${name}`}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        Delete
      </button>
      {open && (
        <Dialog title={`Delete ${name}?`} onClose={() => setOpen(false)}>
          <p>This permanently removes the record. You cannot undo it.</p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="actions">
            <button type="button" className="button" onClick={() => setOpen(false)}>
              Keep it
            </button>
            <button type="button" className="button button-danger-solid" disabled={deleting} onClick={handleDelete}>
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
