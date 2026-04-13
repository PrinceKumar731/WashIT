import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../hooks/useAuth";
import { useStudentDashboard } from "../hooks/useStudentDashboard";

const studentNav = [
  { to: "/student/overview", label: "Overview" },
  { to: "/student/history", label: "Laundry History" },
  { to: "/student/queries", label: "Queries" },
];



const queryConfig = [
  { key: "Open",      bg: "bg-rose-50 dark:bg-rose-900/20",     text: "text-rose-700 dark:text-rose-300",     border: "border-rose-200 dark:border-rose-800/40" },
  { key: "Reviewing", bg: "bg-amber-50 dark:bg-amber-900/20",   text: "text-amber-700 dark:text-amber-300",   border: "border-amber-200 dark:border-amber-800/40" },
  { key: "Resolved",  bg: "bg-emerald-50 dark:bg-emerald-900/20", text: "text-emerald-700 dark:text-emerald-300", border: "border-emerald-200 dark:border-emerald-800/40" },
];


export const StudentOverviewPage = () => {
  const { user } = useAuth();
  const { dashboard, loading, error, stats } = useStudentDashboard();
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    if (!user?.studentId) return;
    const qrPayload = JSON.stringify({ studentId: user.studentId, name: user.name, role: "student" });
    QRCode.toDataURL(qrPayload, { width: 220, margin: 1, color: { dark: "#4c1d95", light: "#ffffff" } }).then(setQrCode);
  }, [user]);

  const latestEntries = useMemo(() => dashboard.laundry.slice(0, 3), [dashboard.laundry]);

  const statusCounts = useMemo(() => {
    const counts = { Collected: 0, Washing: 0, Ready: 0, Delivered: 0 };
    dashboard.laundry.forEach((e) => { if (counts[e.status] !== undefined) counts[e.status]++; });
    return counts;
  }, [dashboard.laundry]);

  const queryBreakdown = useMemo(() => {
    const counts = { Open: 0, Reviewing: 0, Resolved: 0 };
    dashboard.queries.forEach((q) => { if (counts[q.status] !== undefined) counts[q.status]++; });
    return counts;
  }, [dashboard.queries]);

  const resolutionRate = stats.queries > 0
    ? Math.round((queryBreakdown.Resolved / stats.queries) * 100)
    : 0;

  return (
    <Layout title="Dashboard" navItems={studentNav}>
      {/* ── Stat cards ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Laundry Entries" value={stats.total}   tone="sky"     detail="All submitted records" />
        <StatCard label="In Progress"     value={stats.active}  tone="amber"   detail="Still in the laundry cycle" />
        <StatCard label="Ready"           value={stats.ready}   tone="emerald" detail="Available for collection" />
        <StatCard label="Queries"         value={stats.queries} tone="rose"    detail="Issues raised to admin" />
      </div>

      {error ? (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* ── Main content grid ── */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[380px_1fr]">

        {/* Left: Identity card + QR + status breakdown */}
        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          {/* Gradient header */}
          <div className="bg-linear-to-br from-violet-600 via-violet-500 to-purple-600 p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-200 mb-2">Identity Pass</p>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <div className="mt-2 space-y-0.5 text-sm text-violet-100">
              <p>ID: <span className="font-semibold">{user?.studentId}</span></p>
              <p className="truncate">{user?.email}</p>
            </div>
          </div>

          {/* QR code */}
          <div className="p-5 flex flex-col items-center gap-3 border-b border-gray-100 dark:border-slate-800">
            {qrCode ? (
              <img src={qrCode} alt="Student QR code" className="w-full max-w-[190px] rounded-xl border border-gray-100 dark:border-slate-700 bg-white p-2 shadow-sm" />
            ) : (
              <div className="flex h-[190px] w-full max-w-[190px] items-center justify-center rounded-xl border border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm text-gray-400 dark:text-slate-500">
                Generating…
              </div>
            )}
            <p className="text-xs text-center text-gray-400 dark:text-slate-500">
              Show this QR to the laundry admin
            </p>
          </div>

        </div>

        {/* Right: Activity + Queries */}
        <div className="space-y-5">
          {loading ? (
            <LoadingPulse title="Loading Overview" />
          ) : (
            <>
              {/* Recent laundry */}
              <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-sky-600 dark:text-sky-400">
                        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                      </svg>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
                  </div>
                  <Link to="/student/history" className="text-xs font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 transition-colors">
                    View all
                  </Link>
                </div>
                <div className="p-4 space-y-3">
                  {latestEntries.length ? (
                    latestEntries.map((entry) => (
                      <div key={entry._id} className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{entry.clothesDetails}</p>
                          <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                            {new Date(entry.submittedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                            {" · "}
                            {entry.count} item{entry.count !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <StatusBadge status={entry.status === "Collected" ? "Submitted" : entry.status} />
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-8">
                      <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-gray-400">
                          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
                          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 17.48 4H6.52a2 2 0 0 0-1.8 1.11z"/>
                        </svg>
                      </div>
                      <p className="text-sm text-gray-400 dark:text-slate-500">No laundry activity yet.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Support snapshot — enriched */}
              <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-rose-600 dark:text-rose-400">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                      </svg>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">Support Queries</h3>
                  </div>
                  <Link to="/student/queries" className="text-xs font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 transition-colors">
                    Raise query
                  </Link>
                </div>
                <div className="p-5">
                  {/* Query status breakdown */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {queryConfig.map(({ key, bg, text, border }) => (
                      <div key={key} className={`rounded-xl border ${border} ${bg} p-3 text-center`}>
                        <p className={`text-2xl font-bold ${text}`}>{queryBreakdown[key]}</p>
                        <p className={`text-xs font-semibold mt-0.5 ${text}`}>{key}</p>
                      </div>
                    ))}
                  </div>
                  {/* Resolution rate */}
                  {stats.queries > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-xs font-medium text-gray-500 dark:text-slate-400">Resolution rate</p>
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{resolutionRate}%</p>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${resolutionRate}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {stats.queries === 0 && (
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      No queries raised yet. Use the Queries tab to report missing clothes.
                    </p>
                  )}
                </div>
              </div>

            </>
          )}
        </div>
      </div>
    </Layout>
  );
};
