import { Link } from "react-router";
import { REQUEST_STATUSES, type RequestStatus } from "../types";

/** Banderitas: one flag per status, each linking to the requests with that status. */
export function StatusPennants({ counts }: { counts: Record<RequestStatus, number> }) {
  return (
    <div className="pennants">
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 1 Q50 37 100 1" />
      </svg>
      <ul>
        {REQUEST_STATUSES.map((status) => (
          <li key={status}>
            <Link to={`/requests?status=${status}`} data-status={status}>
              <strong>{counts[status]}</strong>
              <span>{status}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
