import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import { AdminLaundryPage } from "./pages/AdminLaundryPage";
import { AdminQueriesPage } from "./pages/AdminQueriesPage";
import { AdminScannerPage } from "./pages/AdminScannerPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { StudentHistoryPage } from "./pages/StudentHistoryPage";
import { StudentOverviewPage } from "./pages/StudentOverviewPage";
import { StudentQueriesPage } from "./pages/StudentQueriesPage";

const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user.role === "admin" ? "/admin/scanner" : "/student/overview"} replace />;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        path="/student/overview"
        element={
          <ProtectedRoute roles={["student"]}>
            <StudentOverviewPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/history"
        element={
          <ProtectedRoute roles={["student"]}>
            <StudentHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/queries"
        element={
          <ProtectedRoute roles={["student"]}>
            <StudentQueriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/scanner"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminScannerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/laundry"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminLaundryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/queries"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminQueriesPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
