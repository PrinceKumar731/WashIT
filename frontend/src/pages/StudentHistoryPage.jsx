import { Layout } from "../components/Layout";
import { LaundryTable } from "../components/LaundryTable";
import { LoadingPulse } from "../components/LoadingPulse";
import { useStudentDashboard } from "../hooks/useStudentDashboard";

const studentNav = [
  { to: "/student/overview", label: "Overview" },
  { to: "/student/history", label: "Laundry History" },
  { to: "/student/queries", label: "Queries" },
];

export const StudentHistoryPage = () => {
  const { dashboard, loading, error } = useStudentDashboard();

  return (
    <Layout
      title="Laundry History"
      navItems={studentNav}
    >
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="mt-6">
        {loading ? (
          <LoadingPulse title="Loading Laundry History" />
        ) : (
          <LaundryTable entries={dashboard.laundry} />
        )}
      </div>
    </Layout>
  );
};
