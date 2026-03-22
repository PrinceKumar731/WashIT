const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Washing: "bg-sky-50 text-sky-700 ring-sky-200",
  Ready: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Collected: "bg-slate-100 text-slate-700 ring-slate-200",
};

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
      statusStyles[status] || "bg-slate-100 text-slate-700 ring-slate-200"
    }`}
  >
    {status}
  </span>
);
