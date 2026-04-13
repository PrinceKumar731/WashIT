const statusStyles = {
  Submitted: {
    wrap: "bg-amber-100 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-800/40",
    dot: "bg-amber-500",
  },
  Collected: {
    wrap: "bg-amber-100 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-800/40",
    dot: "bg-amber-500",
  },
  Washing: {
    wrap: "bg-sky-100 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-800/40",
    dot: "bg-sky-500",
  },
  Ready: {
    wrap: "bg-emerald-100 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-800/40",
    dot: "bg-emerald-500",
  },
  Delivered: {
    wrap: "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-slate-700/60 dark:text-slate-300 dark:ring-slate-600/50",
    dot: "bg-gray-400 dark:bg-slate-400",
  },
};

export const StatusBadge = ({ status }) => {
  const styles = statusStyles[status] || statusStyles.Delivered;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles.wrap}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {status}
    </span>
  );
};
