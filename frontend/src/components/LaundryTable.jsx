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
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-4">Submitted</th>
              <th className="px-5 py-4">Clothes</th>
              <th className="px-5 py-4">Count</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Delivery</th>
              {showActions ? <th className="px-5 py-4">Update</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white text-sm text-slate-700">
            {entries.length ? (
              entries.map((entry) => (
                <tr key={entry._id}>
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
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none transition focus:border-sky-400"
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
                  className="px-5 py-8 text-center text-sm text-slate-500"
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
