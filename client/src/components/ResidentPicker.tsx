import { useCallback, useId, useState } from "react";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import type { Resident } from "../types";
import { fullName } from "../utils/format";
import { SearchBox } from "./SearchBox";

interface ResidentPickerProps {
  /** Name of the chosen resident, or null when none is chosen yet */
  selectedName: string | null;
  onSelect: (resident: Resident) => void;
  onClear: () => void;
  error?: string;
}

/** Searches residents through the API, so it works however many there are. */
export function ResidentPicker({ selectedName, onSelect, onClear, error }: ResidentPickerProps) {
  const errorId = useId();

  if (selectedName) {
    return (
      <div className="field">
        <span className="field-label">Resident</span>
        <div className="picked">
          <strong>{selectedName}</strong>
          <button type="button" className="button" onClick={onClear}>
            Change
          </button>
        </div>
        {error && <p className="field-error">{error}</p>}
      </div>
    );
  }

  return (
    <div
      className="field"
      role="group"
      aria-label="Resident"
      tabIndex={-1}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
    >
      <ResidentSearch onSelect={onSelect} />
      {error && (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

function ResidentSearch({ onSelect }: { onSelect: (resident: Resident) => void }) {
  const [search, setSearch] = useState("");
  const load = useCallback(() => api.residents.list({ search, limit: 5 }), [search]);
  const { data, loading, error } = useLoad(load);

  return (
    <>
      <SearchBox label="Resident" placeholder="Type a name or contact number" value={search} onSearch={setSearch} />
      {error && <p className="field-error">{error}</p>}
      {!data && loading && <p className="hint">Loading residents…</p>}
      {data?.data.length === 0 && <p className="hint">No resident matches. Add them on the Residents page first.</p>}
      {data && data.data.length > 0 && (
        <ul className="picker-results">
          {data.data.map((resident) => (
            <li key={resident.id}>
              <button type="button" onClick={() => onSelect(resident)}>
                <strong>{fullName(resident)}</strong>
                <span>
                  {resident.address}, {resident.purok}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
