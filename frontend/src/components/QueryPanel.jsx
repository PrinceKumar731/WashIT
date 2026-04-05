const queryStatusStyles = {
  Open: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-800/60",
  Reviewing: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-800/60",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-800/60",
};

export const QueryPanel = ({
  queries,
  editable = false,
  onStatusChange,
  updatingId,
}) => (
  <div className="rounded-[24px] border border-slate-200/80 bg-white/92 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur dark:border-slate-800 dark:bg-slate-900/82 dark:shadow-[0_10px_30px_rgba(2,6,23,0.32)]">
    <div className="mb-6 flex items-center justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          Missing Clothes Queries
        </p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Reported issues and follow-ups
        </h3>
      </div>
      <div className="rounded-[18px] bg-slate-50 px-4 py-3 text-right dark:bg-slate-800">
        <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Total</p>
        <p className="text-2xl font-semibold text-slate-900 dark:text-white">{queries.length}</p>
      </div>
    </div>

    <div className="space-y-4">
      {queries.length ? (
        queries.map((query) => (
          <article
            key={query._id}
            className="rounded-[20px] border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-800/80"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">{query.subject}</h4>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
                      queryStatusStyles[query.status]
                    }`}
                  >
                    {query.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{query.description}</p>
                {query.laundryId ? (
                  <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Linked item: {query.laundryId.clothesDetails}
                  </p>
                ) : null}
              </div>

              <div className="min-w-[180px]">
                <p className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {new Date(query.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
                {editable ? (
                  <select
                    value={query.status}
                    onChange={(event) => onStatusChange(query._id, event.target.value)}
                    disabled={updatingId === query._id}
                    className="mt-3 w-full rounded-[14px] border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500"
                  >
                    <option value="Open">Open</option>
                    <option value="Reviewing">Reviewing</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                ) : null}
              </div>
            </div>
          </article>
        ))
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
          No missing-clothes queries have been raised yet.
        </div>
      )}
    </div>
  </div>
);
