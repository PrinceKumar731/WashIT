import { useMemo, useState } from "react";
import { Layout } from "../components/Layout";
import { LoadingPulse } from "../components/LoadingPulse";
import { useAdminLots } from "../hooks/useAdminLots";

const adminNav = [
  { to: "/admin/scanner", label: "Scanner" },
  { to: "/admin/laundry", label: "Laundry" },
  { to: "/admin/queries", label: "Queries" },
];

const STATUS_TABS = [
  { key: "Collected", label: "Collected", color: "bg-amber-500",   pill: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-700 dark:text-amber-300",   activePill: "bg-amber-500 text-white border-amber-500",   badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",   btnNext: "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/20 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900/40" },
  { key: "Washing",   label: "Washing",   color: "bg-sky-500",     pill: "bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-900/20 dark:border-sky-700 dark:text-sky-300",               activePill: "bg-sky-500 text-white border-sky-500",       badge: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",           btnNext: "bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100 dark:bg-sky-900/20 dark:border-sky-700 dark:text-sky-300 dark:hover:bg-sky-900/40" },
  { key: "Ready",     label: "Ready",     color: "bg-emerald-500", pill: "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-300", activePill: "bg-emerald-500 text-white border-emerald-500", badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300", btnNext: "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-700 dark:text-emerald-300 dark:hover:bg-emerald-900/40" },
  { key: "Delivered", label: "Delivered", color: "bg-gray-400",    pill: "bg-gray-50 border-gray-200 text-gray-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300",     activePill: "bg-gray-500 text-white border-gray-500",     badge: "bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300",       btnNext: null },
];

const statusFlow  = { Collected: "Washing", Washing: "Ready", Ready: "Delivered", Delivered: null };
const floorLabel  = (f) => (f === 0 ? "Ground" : `Floor ${f}`);
const formatDate  = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const AdminLaundryPage = () => {
  const { lots, loading, error, setError, advanceLot, fetchLotEntries } = useAdminLots();
  const [activeTab, setActiveTab]     = useState("Collected");
  const [advancingId, setAdvancingId] = useState("");
  const [expandedId, setExpandedId]   = useState(null);
  const [entriesMap, setEntriesMap]   = useState({});

  const counts = useMemo(() => {
    const c = { Collected: 0, Washing: 0, Ready: 0, Delivered: 0 };
    lots.forEach((l) => { if (c[l.status] !== undefined) c[l.status]++; });
    return c;
  }, [lots]);

  const visibleLots = useMemo(
    () => lots.filter((l) => l.status === activeTab),
    [lots, activeTab]
  );

  const handleAdvance = async (e, lot) => {
    e.stopPropagation();
    const next = statusFlow[lot.status];
    if (!next) return;
    setAdvancingId(lot._id);
    setError("");
    try {
      await advanceLot(lot._id, next);
      setEntriesMap((prev) => {
        if (!prev[lot._id]) return prev;
        return { ...prev, [lot._id]: { ...prev[lot._id], entries: prev[lot._id].entries.map((e) => ({ ...e, status: next })) } };
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setAdvancingId("");
    }
  };

  const toggleExpand = async (lotId) => {
    if (expandedId === lotId) { setExpandedId(null); return; }
    setExpandedId(lotId);
    if (entriesMap[lotId]) return;
    setEntriesMap((prev) => ({ ...prev, [lotId]: { loading: true, entries: [], error: "" } }));
    try {
      const data = await fetchLotEntries(lotId);
      setEntriesMap((prev) => ({ ...prev, [lotId]: { loading: false, entries: data.entries || [], error: "" } }));
    } catch (e) {
      setEntriesMap((prev) => ({ ...prev, [lotId]: { loading: false, entries: [], error: e.message } }));
    }
  };

  return (
    <Layout title="Laundry Lots" navItems={adminNav}>
      {error ? (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Status tab bar */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATUS_TABS.map(({ key, label, pill, activePill, color }) => {
          const count = counts[key];
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => { setActiveTab(key); setExpandedId(null); }}
              className={`rounded-2xl border p-4 text-left shadow-sm transition-all ${active ? `${activePill} ring-2 ring-offset-1 ring-violet-400 dark:ring-offset-slate-900` : `${pill} opacity-70 hover:opacity-100`}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
              </div>
              <p className="text-3xl font-bold">{count}</p>
              <div className="mt-2 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div className={`h-full rounded-full ${color} transition-all duration-500`}
                  style={{ width: count > 0 ? "100%" : "0%" }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Lot list */}
      {loading ? (
        <LoadingPulse title="Loading Lots" />
      ) : visibleLots.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-14 text-center shadow-sm">
          <div className="h-14 w-14 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7 text-gray-400 dark:text-slate-500">
              <path d="M3 12h18M3 6h18M3 18h18"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-600 dark:text-slate-300">No {activeTab.toLowerCase()} lots</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Lots will appear here once created via the Scanner page.</p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden divide-y divide-gray-100 dark:divide-slate-800">
          {visibleLots.map((lot) => {
            const next      = statusFlow[lot.status];
            const tab       = STATUS_TABS.find((t) => t.key === lot.status);
            const nextTab   = next ? STATUS_TABS.find((t) => t.key === next) : null;
            const advancing = advancingId === lot._id;
            const isOpen    = expandedId === lot._id;
            const lotData   = entriesMap[lot._id];

            return (
              <div key={lot._id}>
                {/* Lot row */}
                <div
                  className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                  onClick={() => toggleExpand(lot._id)}
                >
                  {/* Left colour bar */}
                  <div className={`w-1 self-stretch rounded-full shrink-0 ${tab?.color}`} />

                  {/* Chevron */}
                  <svg
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                    className={`h-3.5 w-3.5 shrink-0 text-gray-400 dark:text-slate-500 transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
                  >
                    <path d="M9 18l6-6-6-6"/>
                  </svg>

                  {/* Description */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{lot.hostel}</p>
                      <span className="text-gray-300 dark:text-slate-600">·</span>
                      <p className="text-sm text-gray-600 dark:text-slate-300">Wing {lot.wing}</p>
                      <span className="text-gray-300 dark:text-slate-600">·</span>
                      <p className="text-sm text-gray-600 dark:text-slate-300">{floorLabel(lot.floor)}</p>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400 dark:text-slate-500">
                      <span>{formatDate(lot.lotDate)}</span>
                      <span>·</span>
                      <span>{lot.entryCount ?? 0} student{lot.entryCount !== 1 ? "s" : ""}</span>
                    </div>
                  </div>

                  {/* Action — right side */}
                  {next ? (
                    <button
                      onClick={(e) => handleAdvance(e, lot)}
                      disabled={advancing}
                      className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${nextTab?.pill ?? ""}`}
                    >
                      {advancing ? "…" : `Move to ${next}`}
                    </button>
                  ) : (
                    <span className="shrink-0 text-xs text-gray-400 dark:text-slate-500 italic">Done</span>
                  )}
                </div>

                {/* Expanded entries */}
                {isOpen && (
                  <div className="border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/30">
                    {lotData?.loading ? (
                      <div className="px-5 py-6"><LoadingPulse title="Loading entries" /></div>
                    ) : lotData?.error ? (
                      <p className="px-5 py-4 text-sm text-rose-600 dark:text-rose-400">{lotData.error}</p>
                    ) : !lotData || lotData.entries.length === 0 ? (
                      <p className="px-5 py-4 text-sm text-gray-400 dark:text-slate-500 text-center">No entries in this lot yet.</p>
                    ) : (
                      <div className="divide-y divide-gray-100 dark:divide-slate-800">
                        {lotData.entries.map((entry) => {
                          const initials = entry.student?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() ?? "?";
                          return (
                            <div key={entry._id} className="px-5 py-3 flex items-center gap-3">
                              <div className="h-7 w-7 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0 text-xs font-bold text-violet-700 dark:text-violet-300">
                                {initials}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{entry.student?.name ?? "Unknown"}</p>
                                  {entry.student?.studentId && <span className="text-xs text-gray-400 dark:text-slate-500">#{entry.student.studentId}</span>}
                                  {entry.student?.roomNo && <span className="text-xs text-gray-400 dark:text-slate-500">Room {entry.student.roomNo}{entry.student.wing}</span>}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                                  {entry.clothesDetails} <span className="text-gray-400 dark:text-slate-500">({entry.count} items)</span>
                                </p>
                              </div>
                              {entry.deliveryDate && (
                                <span className="text-xs text-gray-400 dark:text-slate-500 shrink-0">{formatDate(entry.deliveryDate)}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
};
