import { NavLink, Outlet } from "react-router";

export function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand">
            <img src="/favicon.svg" alt="" width="34" height="34" />
            <span>Barangay Document Requests</span>
          </NavLink>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Dashboard
            </NavLink>
            <NavLink to="/requests">Requests</NavLink>
            <NavLink to="/residents">Residents</NavLink>
            <NavLink to="/document-types">Documents</NavLink>
          </nav>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
    </>
  );
}
