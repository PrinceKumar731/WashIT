import { StatusBadge } from "./StatusBadge";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const LaundryTable = ({ entries, showActions = false, onStatusChange, updatingId }) => {
  const statuses = ["Collected", "Washing", "Ready", "Delivered"];

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-100 dark:divide-slate-800">
          <thead>
            <tr className="bg-gray-50 dark:bg-slate-800/60 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">
              <th className="px-5 py-3.5">Submitted</th>
              <th className="px-5 py-3.5">Clothes</th>
              <th className="px-5 py-3.5">Count</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Delivery</th>
              {showActions ? <th className="px-5 py-3.5">Update</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-slate-800 text-sm text-gray-700 dark:text-slate-200">
            {entries.length ? (
              entries.map((entry) => (
                <tr key={entry._id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-5 py-4 whitespace-nowrap text-gray-500 dark:text-slate-400 text-xs">
                    {formatDate(entry.submittedAt)}
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                    {entry.clothesDetails}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-900/30 text-xs font-bold text-violet-700 dark:text-violet-300">
                      {entry.count}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={entry.status === "Collected" ? "Submitted" : entry.status} />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-gray-500 dark:text-slate-400 text-xs">
                    {formatDate(entry.deliveryDate)}
                  </td>
                  {showActions ? (
                    <td className="px-5 py-4">
                      <select
                        value={entry.status}
                        onChange={(event) => onStatusChange(entry._id, event.target.value)}
                        disabled={updatingId === entry._id}
                        className="rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-100 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:focus:border-violet-500 dark:focus:ring-violet-900/30 disabled:opacity-60"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  ) : null}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={showActions ? 6 : 5}
                  className="px-5 py-14 text-center"
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-gray-400 dark:text-slate-500">
                        <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
                        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 17.48 4H6.52a2 2 0 0 0-1.8 1.11z"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-slate-300">No laundry entries</p>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">Entries will appear here once added.</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
