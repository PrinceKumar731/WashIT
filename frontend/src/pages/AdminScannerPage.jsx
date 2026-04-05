import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { ScannerPanel } from "../components/ScannerPanel";
import { StatCard } from "../components/StatCard";
import { useAdminSelectedStudent } from "../hooks/useAdminSelectedStudent";

const adminNav = [
  { to: "/admin/scanner", label: "Scanner" },
  { to: "/admin/laundry", label: "Laundry" },
  { to: "/admin/queries", label: "Queries" },
];

export const AdminScannerPage = () => {
  const { studentData, loadingStudent, error, fetchStudent, stats } = useAdminSelectedStudent();

  const handleScanSuccess = async (decodedText) => {
    const parsed = JSON.parse(decodedText);
    if (parsed.role !== "student" || !parsed.studentId) {
      throw new Error("Scanned QR code is not a valid student QR");
    }
    await fetchStudent(parsed.studentId);
  };

  return (
    <Layout
      title="Admin Scanner"
      navItems={adminNav}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Laundry Entries" value={stats.entries} tone="sky" detail="For the selected student" />
        <StatCard label="Ready" value={stats.ready} tone="emerald" detail="Items prepared for pickup" />
        <StatCard label="Active Queries" value={stats.activeQueries} tone="rose" detail="Support cases still open" />
        <StatCard label="Collected" value={stats.collected} tone="amber" detail="Completed handovers" />
      </div>

      {error ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[420px_1fr]">
        <ScannerPanel onScanSuccess={handleScanSuccess} />

        <section className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80">
          {loadingStudent ? (
            <LoadingPulse title="Loading Student Context" />
          ) : studentData ? (
            <>
              <div className="rounded-[28px] bg-linear-to-br from-indigo-500 via-sky-500 to-cyan-400 p-6 text-white">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/75">Selected Student</p>
                <h2 className="mt-3 text-2xl font-semibold">{studentData.name}</h2>
                <div className="mt-3 space-y-1 text-sm text-white/85">
                  <p>Student ID: {studentData.studentId}</p>
                  <p>Email: {studentData.email}</p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6 text-slate-500 dark:text-slate-300">
                Continue to the Laundry or Queries page using the navigation above. The selected student will remain the same there.
              </p>
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
              No student selected yet. Scan a QR code to continue.
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
};
