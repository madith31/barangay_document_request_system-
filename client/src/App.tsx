import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { ToastProvider } from "./components/Toast";
import { DashboardPage } from "./pages/DashboardPage";
import { EditDocumentTypePage, NewDocumentTypePage } from "./pages/DocumentTypeFormPages";
import { DocumentTypeListPage } from "./pages/DocumentTypeListPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RequestDetailsPage } from "./pages/RequestDetailsPage";
import { EditRequestPage, NewRequestPage } from "./pages/RequestFormPages";
import { RequestListPage } from "./pages/RequestListPage";
import { ResidentDetailsPage } from "./pages/ResidentDetailsPage";
import { EditResidentPage, NewResidentPage } from "./pages/ResidentFormPages";
import { ResidentListPage } from "./pages/ResidentListPage";

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="requests" element={<RequestListPage />} />
            <Route path="requests/new" element={<NewRequestPage />} />
            <Route path="requests/:id" element={<RequestDetailsPage />} />
            <Route path="requests/:id/edit" element={<EditRequestPage />} />
            <Route path="residents" element={<ResidentListPage />} />
            <Route path="residents/new" element={<NewResidentPage />} />
            <Route path="residents/:id" element={<ResidentDetailsPage />} />
            <Route path="residents/:id/edit" element={<EditResidentPage />} />
            <Route path="document-types" element={<DocumentTypeListPage />} />
            <Route path="document-types/new" element={<NewDocumentTypePage />} />
            <Route path="document-types/:id/edit" element={<EditDocumentTypePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
