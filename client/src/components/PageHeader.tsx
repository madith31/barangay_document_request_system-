import type { ReactNode } from "react";
import { Link } from "react-router";

interface PageHeaderProps {
  title: string;
  description?: string;
  back?: { to: string; label: string };
  /** Buttons shown beside the title */
  children?: ReactNode;
}

export function PageHeader({ title, description, back, children }: PageHeaderProps) {
  return (
    <header className="page-header">
      <title>{`${title} | Barangay Document Requests`}</title>
      <div>
        {back && (
          <Link className="back-link" to={back.to}>
            {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </header>
  );
}
