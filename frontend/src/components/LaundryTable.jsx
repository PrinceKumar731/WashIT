import { StatusBadge } from "./StatusBadge";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const LaundryTable = ({ entries, showActions = false, onStatusChange, updatingId }) => {
  const statuses = ["Pending", "Washing", "Ready", "Collected"];

  return (
    <div className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white/92 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur dark:border-slate-800 dark:bg-slate-900/82 dark:shadow-[0_10px_30px_rgba(2,6,23,0.32)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <thead className="bg-slate-50/80 dark:bg-slate-900">
            <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              <th className="px-5 py-4">Submitted</th>
              <th className="px-5 py-4">Clothes</th>
              <th className="px-5 py-4">Count</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Delivery</th>
              {showActions ? <th className="px-5 py-4">Update</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white/95 text-sm text-slate-700 dark:divide-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            {entries.length ? (
              entries.map((entry) => (
                <tr key={entry._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70">
                  <td className="px-5 py-4">{formatDate(entry.submittedAt)}</td>
                  <td className="px-5 py-4">{entry.clothesDetails}</td>
                  <td className="px-5 py-4">{entry.count}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={entry.status} />
                  </td>
                  <td className="px-5 py-4">{formatDate(entry.deliveryDate)}</td>
                  {showActions ? (
                    <td className="px-5 py-4">
                      <select
                        value={entry.status}
                        onChange={(event) => onStatusChange(entry._id, event.target.value)}
                        disabled={updatingId === entry._id}
                        className="w-full rounded-[14px] border border-slate-200 bg-white px-3 py-2 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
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
                  className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  No laundry entries available yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
