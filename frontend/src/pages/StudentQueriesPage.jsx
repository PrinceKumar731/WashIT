import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { QueryPanel } from "../components/QueryPanel";
import { useStudentDashboard } from "../hooks/useStudentDashboard";
import { apiRequest } from "../lib/api";

const studentNav = [
  { to: "/student/overview", label: "Overview" },
  { to: "/student/history", label: "Laundry History" },
  { to: "/student/queries", label: "Queries" },
];

const initialQueryForm = {
  subject: "",
  description: "",
  laundryId: "",
};

export const StudentQueriesPage = () => {
  const { dashboard, setDashboard, loading, error, setError } = useStudentDashboard();
  const [queryForm, setQueryForm] = useState(initialQueryForm);
  const [submittingQuery, setSubmittingQuery] = useState(false);
  const [querySuccess, setQuerySuccess] = useState("");

  useEffect(() => {
    if (!querySuccess) {
      return undefined;
    }

    const timer = setTimeout(() => setQuerySuccess(""), 3000);
    return () => clearTimeout(timer);
  }, [querySuccess]);

  const handleQueryChange = (event) => {
    const { name, value } = event.target;
    setQueryForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuerySubmit = async (event) => {
    event.preventDefault();
    setSubmittingQuery(true);
    setError("");

    try {
      const createdQuery = await apiRequest("/queries", {
        method: "POST",
        body: JSON.stringify({
          ...queryForm,
          laundryId: queryForm.laundryId || undefined,
        }),
      });

      setDashboard((prev) => ({
        ...prev,
        queries: [createdQuery, ...prev.queries],
      }));
      setQueryForm(initialQueryForm);
      setQuerySuccess("Your missing-clothes query has been submitted.");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmittingQuery(false);
    }
  };

  return (
    <Layout
      title="Missing Clothes Queries"
      navItems={studentNav}
    >
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[420px_1fr]">
        <section className="rounded-[24px] border border-slate-200/80 bg-white/92 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur dark:border-slate-800 dark:bg-slate-900/82">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Raise a Query</p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">Report missing clothes</h3>
          <form className="mt-5 space-y-4" onSubmit={handleQuerySubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Subject</label>
              <input
                name="subject"
                required
                value={queryForm.subject}
                onChange={handleQueryChange}
                className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Related laundry entry</label>
              <select
                name="laundryId"
                value={queryForm.laundryId}
                onChange={handleQueryChange}
                className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
              >
                <option value="">Select an entry (optional)</option>
                {dashboard.laundry.map((entry) => (
                  <option key={entry._id} value={entry._id}>
                    {new Date(entry.submittedAt).toLocaleDateString("en-IN")} - {entry.clothesDetails}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Description</label>
              <textarea
                name="description"
                required
                rows="5"
                value={queryForm.description}
                onChange={handleQueryChange}
                className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
              />
            </div>
            {querySuccess ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-700/60 dark:bg-emerald-500/10 dark:text-emerald-300">
                {querySuccess}
              </div>
            ) : null}
            <button
              type="submit"
              disabled={submittingQuery}
              className="w-full rounded-[18px] bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              {submittingQuery ? "Submitting Query..." : "Submit Query"}
            </button>
          </form>
        </section>

        <section>
          {loading ? (
            <LoadingPulse title="Loading Query History" />
          ) : (
            <QueryPanel queries={dashboard.queries} />
          )}
        </section>
      </div>
    </Layout>
  );
};
