import { Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "./auth";
import { Shell } from "./layout";
import { LoginPage } from "./pages/Login";
import { DashboardPage } from "./pages/Dashboard";
import { RequestsPage } from "./pages/Requests";
import { PostsPage } from "./pages/Posts";
import { PostEditorPage } from "./pages/PostEditor";
import { DoctorsPage } from "./pages/Doctors";
import { DoctorEditorPage } from "./pages/DoctorEditor";
import { FaqsPage } from "./pages/Faqs";
import { ReviewsPage } from "./pages/Reviews";
import { ResultsPage } from "./pages/Results";
import { CasesPage } from "./pages/Cases";
import { CaseEditorPage } from "./pages/CaseEditor";
import { PackagesPage } from "./pages/Packages";
import { SettingsPage } from "./pages/Settings";

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <Shell />
          </RequireAuth>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/requests" element={<RequestsPage />} />
        <Route path="/posts" element={<PostsPage />} />
        <Route path="/posts/new" element={<PostEditorPage />} />
        <Route path="/posts/:id" element={<PostEditorPage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/doctors/new" element={<DoctorEditorPage />} />
        <Route path="/doctors/:id" element={<DoctorEditorPage />} />
        <Route path="/faqs" element={<FaqsPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/cases/new" element={<CaseEditorPage />} />
        <Route path="/cases/:id" element={<CaseEditorPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
