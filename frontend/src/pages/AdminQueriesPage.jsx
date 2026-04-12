import { useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { StatusBadge } from "../components/StatusBadge";
import { useAdminQueries } from "../hooks/useAdminQueries";

const adminNav = [
  { to: "/admin/scanner", label: "Scanner" },
  { to: "/admin/laundry", label: "Laundry" },
  { to: "/admin/queries", label: "Queries" },
];

const FILTERS = ["All", "Open", "Reviewing", "Resolved"];

const statusStyles = {
  Open:      { dot: "bg-rose-500",    badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800/40" },
  Reviewing: { dot: "bg-amber-500",   badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800/40" },
  Resolved:  { dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800/40" },
};

const NEXT_STATUS = { Open: "Reviewing", Reviewing: "Resolved" };

const formatDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const AdminQueriesPage = () => {
  const { queries, loading, error, setError, updateQueryStatus } = useAdminQueries();
  const [filter, setFilter]       = useState("All");
  const [updatingId, setUpdatingId] = useState("");

  const counts = useMemo(() => {
    const c = { Open: 0, Reviewing: 0, Resolved: 0 };
    queries.forEach((q) => { if (c[q.status] !== undefined) c[q.status]++; });
    return c;
  }, [queries]);

  const visible = useMemo(
    () => (filter === "All" ? queries : queries.filter((q) => q.status === filter)),
    [queries, filter]
  );

  const resolutionRate = queries.length > 0
    ? Math.round((counts.Resolved / queries.length) * 100)
    : 0;

  const handleStatusChange = async (queryId, status) => {
    setUpdatingId(queryId);
    setError("");
    try {
      await updateQueryStatus(queryId, status);
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <Layout title="Query Desk" navItems={adminNav}>
      {error ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Stats row */}
      <div className="mb-5 rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm px-5 py-4 flex flex-wrap items-center gap-6">
        {Object.entries(counts).map(([status, count]) => (
          <div key={status} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${statusStyles[status].dot} shrink-0`} />
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white leading-none">{count}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">{status}</p>
            </div>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-3 min-w-[180px]">
          <div className="flex-1 h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${resolutionRate}%` }} />
          </div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">{resolutionRate}% resolved</span>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
              filter === f
                ? "bg-violet-600 text-white shadow-md shadow-violet-200 dark:shadow-violet-900/30"
                : "border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-600 dark:text-slate-300 hover:border-violet-300 dark:hover:border-violet-700"
            }`}
          >
            {f}{f !== "All" ? ` (${counts[f]})` : ` (${queries.length})`}
          </button>
        ))}
      </div>

      {/* Query list */}
      {loading ? (
        <LoadingPulse title="Loading Queries" />
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-14 text-center shadow-sm">
          <div className="h-14 w-14 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7 text-gray-400 dark:text-slate-500">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <p className="text-sm font-semibold text-gray-600 dark:text-slate-300">No {filter !== "All" ? filter.toLowerCase() : ""} queries</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((query) => {
            const style  = statusStyles[query.status];
            const next   = NEXT_STATUS[query.status];
            const updating = updatingId === query._id;

            return (
              <div key={query._id} className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div className="flex items-start gap-4 p-5">
                  {/* Status dot */}
                  <span className={`mt-1.5 h-2.5 w-2.5 rounded-full ${style.dot} shrink-0`} />

                  <div className="flex-1 min-w-0">
                    {/* Subject + badge */}
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{query.subject}</p>
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${style.badge}`}>
                        {query.status}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-500 dark:text-slate-400 mb-2 leading-relaxed">{query.description}</p>

                    {/* Student info */}
                    {query.student && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 dark:text-slate-500">
                        <span className="flex items-center gap-1">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                          </svg>
                          <strong className="text-gray-600 dark:text-slate-300">{query.student.name}</strong>
                        </span>
                        <span>ID: {query.student.studentId}</span>
                        {query.student.hostel && (
                          <span>{query.student.hostel} · Wing {query.student.wing} · Room {query.student.roomNo}{query.student.wing}</span>
                        )}
                        <span>{formatDate(query.createdAt)}</span>
                      </div>
                    )}

                    {/* Linked laundry */}
                    {query.laundryId && typeof query.laundryId === "object" && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-sky-100 dark:border-sky-800/40 bg-sky-50 dark:bg-sky-900/20 px-2.5 py-1 text-xs text-sky-700 dark:text-sky-300">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3 w-3 shrink-0">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                        {query.laundryId.clothesDetails} · {query.laundryId.status}
                      </div>
                    )}
                  </div>

                  {/* Action */}
                  <div className="shrink-0">
                    {next ? (
                      <button
                        onClick={() => handleStatusChange(query._id, next)}
                        disabled={updating}
                        className="rounded-lg border border-violet-200 dark:border-violet-700 bg-violet-50 dark:bg-violet-900/20 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/40 disabled:opacity-60 transition-colors whitespace-nowrap"
                      >
                        {updating ? "…" : `Mark ${next}`}
                      </button>
                    ) : (
                      <span className="rounded-lg border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        ✓ Resolved
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
};
