import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { StatCard } from "../components/StatCard";
import { useAuth } from "../hooks/useAuth";
import { useStudentDashboard } from "../hooks/useStudentDashboard";

const studentNav = [
  { to: "/student/overview", label: "Overview" },
  { to: "/student/history", label: "Laundry History" },
  { to: "/student/queries", label: "Queries" },
];

export const StudentOverviewPage = () => {
  const { user } = useAuth();
  const { dashboard, loading, error, stats } = useStudentDashboard();
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    if (!user?.studentId) {
      return;
    }

    const qrPayload = JSON.stringify({
      studentId: user.studentId,
      name: user.name,
      role: "student",
    });

    QRCode.toDataURL(qrPayload, {
      width: 220,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    }).then(setQrCode);
  }, [user]);

  const latestEntries = useMemo(() => dashboard.laundry.slice(0, 3), [dashboard.laundry]);

  return (
    <Layout
      title="Student Workspace"
      navItems={studentNav}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Laundry Entries" value={stats.total} tone="sky" detail="All submitted records" />
        <StatCard label="In Progress" value={stats.active} tone="amber" detail="Still in the laundry cycle" />
        <StatCard label="Ready" value={stats.ready} tone="emerald" detail="Available for collection" />
        <StatCard label="Queries" value={stats.queries} tone="rose" detail="Issues raised to admin" />
      </div>

      {error ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80">
          <div className="rounded-[28px] bg-linear-to-br from-sky-500 via-cyan-500 to-indigo-500 p-6 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/75">Identity Pass</p>
            <h2 className="mt-3 text-2xl font-semibold">{user?.name}</h2>
            <div className="mt-3 space-y-1 text-sm text-white/85">
              <p>Student ID: {user?.studentId}</p>
              <p>Email: {user?.email}</p>
            </div>
          </div>
          <div className="mt-6 rounded-[28px] bg-linear-to-br from-slate-50 to-sky-50 p-5 dark:from-slate-800 dark:to-slate-900">
            {qrCode ? (
              <img src={qrCode} alt="Student QR code" className="mx-auto w-full max-w-[220px] rounded-2xl bg-white p-3 shadow-sm dark:bg-slate-100" />
            ) : (
              <div className="flex h-[220px] items-center justify-center text-sm text-slate-400 dark:text-slate-500">Generating QR...</div>
            )}
          </div>
        </section>

        <section className="space-y-6">
          {loading ? (
            <LoadingPulse title="Loading Overview" />
          ) : (
            <>
              <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">Recent Activity</p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Latest laundry updates</h3>
                <div className="mt-5 grid gap-4">
                  {latestEntries.length ? (
                    latestEntries.map((entry) => (
                      <div key={entry._id} className="rounded-3xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-800/70">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                          <div>
                            <p className="text-base font-semibold text-slate-900 dark:text-white">{entry.clothesDetails}</p>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                              Submitted {new Date(entry.submittedAt).toLocaleDateString("en-IN")}
                            </p>
                          </div>
                          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                            {entry.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
                      No laundry activity yet.
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-fuchsia-600">Support Snapshot</p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Open complaints at a glance</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-300">
                  You have {stats.queries} query{stats.queries === 1 ? "" : "ies"} logged. Visit the Queries page to raise a new missing-clothes complaint or review current updates.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </Layout>
  );
};
