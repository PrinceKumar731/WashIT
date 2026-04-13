import { useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import { LaundryTable } from "../components/LaundryTable";
import { LoadingPulse } from "../components/LoadingPulse";
import { useStudentDashboard } from "../hooks/useStudentDashboard";

const studentNav = [
  { to: "/student/overview", label: "Overview" },
  { to: "/student/history", label: "Laundry History" },
  { to: "/student/queries", label: "Queries" },
];

const STATUS_TABS = [
  { key: "All",       label: "All",       bg: "bg-violet-500",  light: "bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-900/20 dark:border-violet-700 dark:text-violet-300" },
  { key: "Collected", label: "Submitted", bg: "bg-amber-500",   light: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-700 dark:text-amber-300" },
  { key: "Washing",   label: "Washing",   bg: "bg-sky-500",     light: "bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-900/20 dark:border-sky-700 dark:text-sky-300" },
  { key: "Ready",     label: "Ready",     bg: "bg-emerald-500", light: "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-300" },
  { key: "Delivered", label: "Delivered", bg: "bg-gray-400",    light: "bg-gray-50 border-gray-200 text-gray-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300" },
];

export const StudentHistoryPage = () => {
  const { dashboard, loading, error } = useStudentDashboard();
  const [activeFilter, setActiveFilter] = useState("All");

  const statusCounts = useMemo(() => {
    const counts = { Collected: 0, Washing: 0, Ready: 0, Delivered: 0 };
    dashboard.laundry.forEach((e) => {
      if (counts[e.status] !== undefined) counts[e.status]++;
    });
    return counts;
  }, [dashboard.laundry]);

  const total = dashboard.laundry.length;

  const filteredEntries = useMemo(
    () => activeFilter === "All"
      ? dashboard.laundry
      : dashboard.laundry.filter((e) => e.status === activeFilter),
    [dashboard.laundry, activeFilter]
  );

  return (
    <Layout
      title="Laundry History"
      navItems={studentNav}
    >
      {error ? (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Clickable status filter cards */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STATUS_TABS.map(({ key, label, bg, light }) => {
          const count = key === "All" ? total : statusCounts[key];
          const pct   = key === "All" ? 100 : (total > 0 ? Math.round((count / total) * 100) : 0);
          const active = activeFilter === key;

          return (
            <button
              key={key}
              onClick={() => setActiveFilter(key)}
              className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${light} ${
                active
                  ? "ring-2 ring-offset-1 ring-violet-400 dark:ring-offset-slate-900 opacity-100"
                  : "opacity-60 hover:opacity-90"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
              </div>
              <p className="text-3xl font-bold">{count}</p>
              {key !== "All" && (
                <div className="mt-2 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${bg} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Info bar */}
      <div className="mb-5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm px-5 py-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-violet-600 dark:text-violet-400">
              <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <p className="text-base font-semibold text-gray-900 dark:text-white">Submitted → Washing → Ready → Delivered</p>
        </div>
        <div className="ml-auto text-sm text-gray-500 dark:text-slate-400">
          Showing <span className="font-bold text-gray-900 dark:text-white">{filteredEntries.length}</span>
          {activeFilter !== "All" && ` ${STATUS_TABS.find((t) => t.key === activeFilter)?.label ?? activeFilter}`} of {total} entries
        </div>
      </div>

      {loading ? (
        <LoadingPulse title="Loading Laundry History" />
      ) : (
        <LaundryTable entries={filteredEntries} />
      )}
    </Layout>
  );
};
