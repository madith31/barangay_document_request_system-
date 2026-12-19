import { Link } from "react-router";
import type { DocumentRequest } from "../types";
import { formatDate, formatFee } from "../utils/format";
import { StatusBadge } from "./StatusBadge";

interface RequestTableProps {
  requests: DocumentRequest[];
  /** Hidden on a resident's own page, where every row is the same person */
  showResident?: boolean;
}

export function RequestTable({ requests, showResident = true }: RequestTableProps) {
  return (
    <table className="record-table">
      <thead>
        <tr>
          <th scope="col">Reference no.</th>
          {showResident && <th scope="col">Resident</th>}
          <th scope="col">Document</th>
          <th scope="col">Requested</th>
          <th scope="col" className="number">
            Fee
          </th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {requests.map((request) => (
          <tr key={request.id}>
            <td data-label="Reference no.">
              <Link to={`/requests/${request.id}`}>{request.referenceNo}</Link>
            </td>
            {showResident && <td data-label="Resident">{request.residentName}</td>}
            <td data-label="Document">{request.documentTypeName}</td>
            <td data-label="Requested">{formatDate(request.requestedAt)}</td>
            <td data-label="Fee" className="number">
              {formatFee(request.totalFee)}
            </td>
            <td data-label="Status">
              <StatusBadge status={request.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
