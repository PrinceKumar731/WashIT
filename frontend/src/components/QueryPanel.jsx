const queryStatusStyles = {
  Open: {
    wrap: "bg-rose-100 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-800/40",
    dot: "bg-rose-500",
  },
  Reviewing: {
    wrap: "bg-amber-100 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-800/40",
    dot: "bg-amber-500",
  },
  Resolved: {
    wrap: "bg-emerald-100 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-800/40",
    dot: "bg-emerald-500",
  },
};

export const QueryPanel = ({ queries, editable = false, onStatusChange, updatingId }) => (
  <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex flex-col h-full">
    {/* Header */}
    <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-violet-600 dark:text-violet-400">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Missing Clothes Queries</h3>
      </div>
      <div className="h-7 min-w-[28px] rounded-full bg-violet-100 dark:bg-violet-900/30 px-2.5 flex items-center justify-center">
        <span className="text-xs font-bold text-violet-700 dark:text-violet-300">{queries.length}</span>
      </div>
    </div>

    {/* Content */}
    <div className="p-5 space-y-3 flex-1 overflow-y-auto">
      {queries.length ? (
        queries.map((query) => {
          const style = queryStatusStyles[query.status] || queryStatusStyles.Open;
          return (
            <article
              key={query._id}
              className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{query.subject}</h4>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.wrap}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      {query.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">{query.description}</p>
                  {query.laundryId ? (
                    <p className="mt-2 text-xs font-medium text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                      Linked: {query.laundryId.clothesDetails}
                    </p>
                  ) : null}
                </div>

                <div className="sm:ml-4 sm:shrink-0 sm:min-w-[160px]">
                  <p className="text-xs text-gray-400 dark:text-slate-500 mb-2">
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
                      className="w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-gray-700 dark:text-slate-100 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:focus:border-violet-500 dark:focus:ring-violet-900/30 disabled:opacity-60"
                    >
                      <option value="Open">Open</option>
                      <option value="Reviewing">Reviewing</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })
      ) : (
        <div className="flex flex-col items-center gap-3 py-10">
          <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-gray-400 dark:text-slate-500">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700 dark:text-slate-300">No queries yet</p>
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">Missing clothes queries will appear here.</p>
          </div>
        </div>
      )}
    </div>
  </div>
);
