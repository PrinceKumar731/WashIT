import { useCallback, useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { ScannerPanel } from "../components/ScannerPanel";
import { useAdminSelectedStudent } from "../hooks/useAdminSelectedStudent";
import { apiRequest } from "../lib/api";

const adminNav = [
  { to: "/admin/scanner", label: "Scanner" },
  { to: "/admin/laundry", label: "Laundry" },
  { to: "/admin/queries", label: "Queries" },
];

const CLOTHES_ITEMS = ["Shirt", "Trouser", "T-Shirt", "Shorts", "Bedsheet", "Towel"];
const EMPTY_CLOTHES = Object.fromEntries(CLOTHES_ITEMS.map((i) => [i, 0]));
const statusFlow = { Collected: "Washing", Washing: "Ready", Ready: "Delivered" };

const floorLabel = (f) => (f === 0 ? "Ground Floor" : `Floor ${f}`);

export const AdminScannerPage = () => {
  const { studentData, loadingStudent, error, setError, fetchStudent } = useAdminSelectedStudent();

  const [clothes, setClothes]         = useState(EMPTY_CLOTHES);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [lot, setLot]                 = useState(null);
  const [submitting, setSubmitting]   = useState(false);
  const [success, setSuccess]         = useState("");

  // ── QR scan ──────────────────────────────────────────────────────────────
  const handleScanSuccess = useCallback(async (decodedText) => {
    let parsed;
    try {
      parsed = JSON.parse(decodedText);
    } catch {
      throw new Error("Invalid QR code format");
    }
    if (parsed.role !== "student" || !parsed.studentId) {
      throw new Error("Scanned QR is not a valid student QR");
    }

    const data = await fetchStudent(parsed.studentId);
    if (!data?.student) return;

    const s = data.student;
    // Auto-create / find today's lot for this student's location
    try {
      const lotData = await apiRequest("/lots", {
        method: "POST",
        body: JSON.stringify({
          hostel: s.hostel,
          wing: s.wing,
          floor: s.floor,
        }),
      });
      setLot(lotData);
    } catch (e) {
      setError(e.message);
    }

    setClothes(EMPTY_CLOTHES);
    setDeliveryDate("");
    setSuccess("");
  }, [fetchStudent, setError]);

  // ── Clothes counter ───────────────────────────────────────────────────────
  const adjust = (item, delta) =>
    setClothes((prev) => ({ ...prev, [item]: Math.max(0, prev[item] + delta) }));

  const totalCount = useMemo(() => Object.values(clothes).reduce((a, b) => a + b, 0), [clothes]);

  const clothesDetails = useMemo(() =>
    Object.entries(clothes)
      .filter(([, qty]) => qty > 0)
      .map(([item, qty]) => `${qty} ${item}${qty > 1 ? "s" : ""}`)
      .join(", "),
    [clothes]
  );

  // ── Submit laundry entry ──────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentData || !lot) return;
    if (totalCount === 0) { setError("Add at least one item."); return; }
    if (!deliveryDate)    { setError("Set a delivery date."); return; }

    setSubmitting(true);
    setError("");
    try {
      await apiRequest("/laundry", {
        method: "POST",
        body: JSON.stringify({
          studentId:      studentData.studentId,
          clothesDetails: clothesDetails,
          count:          totalCount,
          lotId:          lot._id,
          deliveryDate,
        }),
      });
      setSuccess(`Entry added for ${studentData.name} — ${clothesDetails}`);
      setClothes(EMPTY_CLOTHES);
      setDeliveryDate("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const initials = studentData?.name
    ? studentData.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "";

  return (
    <Layout title="Scanner" navItems={adminNav}>
      {error ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-800/40 dark:bg-emerald-900/20 dark:text-emerald-300 flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          {success}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        {/* Scanner */}
        <ScannerPanel onScanSuccess={handleScanSuccess} />

        {/* Right panel */}
        {loadingStudent ? (
          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6">
            <LoadingPulse title="Loading Student" />
          </div>
        ) : studentData ? (
          <div className="space-y-4">
            {/* Student profile */}
            <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
              <div className="bg-linear-to-br from-violet-600 via-violet-500 to-purple-600 px-6 py-4 flex items-center gap-4">
                <div className="h-11 w-11 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-base shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white text-base truncate">{studentData.name}</p>
                  <p className="text-violet-200 text-xs">
                    ID {studentData.studentId} · Room {studentData.roomNo}{studentData.wing}
                  </p>
                </div>
                {lot && (
                  <div className="hidden sm:block text-right shrink-0">
                    <p className="text-xs text-violet-200">Lot</p>
                    <p className="text-sm font-semibold text-white">
                      {lot.hostel} · Wing {lot.wing} · {floorLabel(lot.floor)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Lot info */}
            {lot && (
              <div className="rounded-xl border border-violet-200 dark:border-violet-800/40 bg-violet-50 dark:bg-violet-900/20 px-4 py-3 flex items-center gap-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                <p className="text-sm text-violet-700 dark:text-violet-300">
                  Lot: <strong>{lot.hostel} · Wing {lot.wing} · {floorLabel(lot.floor)}</strong>
                  {" · "}Status: <strong>{lot.status}</strong>
                </p>
              </div>
            )}

            {/* Clothes picker form */}
            <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                <p className="text-base font-semibold text-gray-900 dark:text-white">Add Laundry Entry</p>
                {totalCount > 0 && (
                  <span className="rounded-full bg-violet-100 dark:bg-violet-900/40 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-300">
                    {totalCount} items
                  </span>
                )}
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {/* Clothes grid */}
                <div className="space-y-2">
                  {CLOTHES_ITEMS.map((item) => (
                    <div key={item} className="flex items-center justify-between rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50 px-4 py-2.5">
                      <span className="text-sm font-medium text-gray-700 dark:text-slate-200 w-28">{item}</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => adjust(item, -1)}
                          disabled={clothes[item] === 0}
                          className="h-7 w-7 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-base flex items-center justify-center transition-colors"
                        >−</button>
                        <span className={`w-6 text-center text-sm font-bold tabular-nums ${clothes[item] > 0 ? "text-violet-600 dark:text-violet-400" : "text-gray-300 dark:text-slate-600"}`}>
                          {clothes[item]}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjust(item, 1)}
                          className="h-7 w-7 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 font-bold text-base flex items-center justify-center transition-colors"
                        >+</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary */}
                {totalCount > 0 && (
                  <div className="rounded-xl border border-violet-100 dark:border-violet-900/40 bg-violet-50 dark:bg-violet-900/20 px-4 py-2.5">
                    <p className="text-xs text-violet-700 dark:text-violet-300"><strong>Summary:</strong> {clothesDetails}</p>
                  </div>
                )}

                {/* Delivery date */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Expected delivery date</label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-violet-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || totalCount === 0 || !deliveryDate}
                  className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 hover:bg-violet-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-violet-900/30 transition-all"
                >
                  {submitting ? "Saving…" : `Add Entry (${totalCount} items)`}
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* No student scanned */
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-14 text-center shadow-sm">
            <div className="h-16 w-16 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-8 w-8 text-violet-500 dark:text-violet-400">
                <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>
                <rect x="7" y="7" width="10" height="10" rx="1"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">No student scanned yet</p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-1 max-w-xs">
                Scan a student QR code using the scanner on the left. The add laundry form will appear here automatically.
              </p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
