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

const initialQueryForm = { subject: "", description: "", laundryId: "" };

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30";


export const StudentQueriesPage = () => {
  const { dashboard, setDashboard, loading, error, setError } = useStudentDashboard();
  const [queryForm, setQueryForm] = useState(initialQueryForm);
  const [submittingQuery, setSubmittingQuery] = useState(false);
  const [querySuccess, setQuerySuccess] = useState("");

  useEffect(() => {
    if (!querySuccess) return undefined;
    const timer = setTimeout(() => setQuerySuccess(""), 3500);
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
        body: JSON.stringify({ ...queryForm, laundryId: queryForm.laundryId || undefined }),
      });
      setDashboard((prev) => ({ ...prev, queries: [createdQuery, ...prev.queries] }));
      setQueryForm(initialQueryForm);
      setQuerySuccess("Your missing-clothes query has been submitted successfully.");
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
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-2 xl:h-[calc(100vh-9rem)]">
        {/* Left: Form */}
        <div className="flex flex-col h-full">
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col flex-1 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center gap-3 shrink-0">
              <div className="h-9 w-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-violet-600 dark:text-violet-400">
                  <path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
                </svg>
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">Raise a Query</h3>
            </div>

            <form className="p-6 flex flex-col flex-1 gap-4" onSubmit={handleQuerySubmit}>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">Subject</label>
                <input
                  name="subject"
                  required
                  value={queryForm.subject}
                  onChange={handleQueryChange}
                  placeholder="e.g. Missing blue shirt from batch 3"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">Related laundry entry</label>
                <select name="laundryId" value={queryForm.laundryId} onChange={handleQueryChange} className={inputClass}>
                  <option value="">Select an entry (optional)</option>
                  {dashboard.laundry.map((entry) => (
                    <option key={entry._id} value={entry._id}>
                      {new Date(entry.submittedAt).toLocaleDateString("en-IN")} — {entry.clothesDetails}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col flex-1 min-h-0">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">Description</label>
                <textarea
                  name="description"
                  required
                  value={queryForm.description}
                  onChange={handleQueryChange}
                  placeholder="Describe the missing item in detail — colour, type, size, any identifying marks…"
                  className={`${inputClass} flex-1 resize-none`}
                />
              </div>

              {querySuccess ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-800/40 dark:bg-emerald-900/20 dark:text-emerald-300 shrink-0">
                  {querySuccess}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submittingQuery}
                className="w-full shrink-0 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition-all hover:bg-violet-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-violet-900/30"
              >
                {submittingQuery ? "Submitting…" : "Submit Query"}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Query history */}
        <div className="flex flex-col h-full min-h-0">
          {loading ? (
            <LoadingPulse title="Loading Query History" />
          ) : (
            <QueryPanel queries={dashboard.queries} />
          )}
        </div>
      </div>
    </Layout>
  );
};
