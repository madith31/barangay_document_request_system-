import { Link } from "react-router";
import { PageHeader } from "../components/PageHeader";
import { RequestTable } from "../components/RequestTable";
import { EmptyState, ErrorMessage, Loading } from "../components/StateMessages";
import { StatusPennants } from "../components/StatusPennants";
import { useLoad } from "../hooks/useLoad";
import { api } from "../services/api";
import { formatPeso, plural } from "../utils/format";

export function DashboardPage() {
  const { data, error, reload } = useLoad(api.dashboard);

  return (
    <>
      <PageHeader title="Dashboard">
        <Link className="button button-primary" to="/requests/new">
          New request
        </Link>
      </PageHeader>
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!data && !error && <Loading label="Loading the dashboard" />}
      {data && (
        <>
          <StatusPennants counts={data.statusCounts} />
          <p className="totals">
            {plural(data.totalRequests, "request")} from {plural(data.totalResidents, "registered resident")}.{" "}
            {formatPeso(data.feesCollected)} collected from released documents.
          </p>
          <div className="dashboard-columns">
            <section>
              <h2>Waiting the longest</h2>
              {data.waitingLongest.length > 0 ? (
                <RequestTable requests={data.waitingLongest} />
              ) : (
                <EmptyState title="No one is waiting">
                  <p>Every request has been prepared.</p>
                </EmptyState>
              )}
            </section>
            <section>
              <h2>Most requested</h2>
              {data.popularDocuments.length > 0 ? (
                <ol className="popular">
                  {data.popularDocuments.map((document) => (
                    <li key={document.id}>
                      <Link to={`/requests?documentTypeId=${document.id}`}>{document.name}</Link>
                      <span>{document.requestCount}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState title="No requests yet" />
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
