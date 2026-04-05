import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { QueryPanel } from "../components/QueryPanel";
import { useAdminSelectedStudent } from "../hooks/useAdminSelectedStudent";
import { apiRequest } from "../lib/api";
import { useState } from "react";

const adminNav = [
  { to: "/admin/scanner", label: "Scanner" },
  { to: "/admin/laundry", label: "Laundry" },
  { to: "/admin/queries", label: "Queries" },
];

export const AdminQueriesPage = () => {
  const { studentData, queries, setQueries, loadingStudent, error, setError } = useAdminSelectedStudent();
  const [updatingId, setUpdatingId] = useState("");

  const handleQueryStatusChange = async (queryId, status) => {
    setUpdatingId(queryId);
    setError("");

    try {
      const updated = await apiRequest(`/queries/${queryId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setQueries((prev) => prev.map((query) => (query._id === queryId ? updated : query)));
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <Layout
      title="Admin Query Desk"
      navItems={adminNav}
    >
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="mt-6">
        {!studentData ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white/80 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
            No student is selected. Scan a student QR from the Scanner page first.
          </div>
        ) : loadingStudent ? (
          <LoadingPulse title="Loading Query Desk" />
        ) : (
          <QueryPanel queries={queries} editable onStatusChange={handleQueryStatusChange} updatingId={updatingId} />
        )}
      </div>
    </Layout>
  );
};
