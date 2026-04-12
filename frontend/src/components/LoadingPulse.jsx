export const LoadingPulse = ({ title = "Loading", subtitle = "Please wait while we prepare your data." }) => (
  <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm">
    <div className="flex items-center gap-4">
      <div className="relative h-12 w-12 shrink-0">
        <div className="absolute inset-0 rounded-full bg-violet-200 dark:bg-violet-800/50 animate-ping" />
        <div className="absolute inset-2 rounded-full bg-violet-500 dark:bg-violet-600" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-slate-400">{subtitle}</p>
      </div>
    </div>
    <div className="mt-6 space-y-3">
      <div className="h-2.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
        <div className="h-full w-2/3 rounded-full bg-linear-to-r from-violet-300 via-violet-200 to-violet-300 dark:from-violet-700 dark:via-violet-600 dark:to-violet-700 animate-pulse" />
      </div>
      <div className="h-2.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
        <div className="h-full w-1/2 rounded-full bg-linear-to-r from-violet-200 via-violet-100 to-violet-200 dark:from-violet-800 dark:via-violet-700 dark:to-violet-800 animate-pulse" />
      </div>
      <div className="h-2.5 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
        <div className="h-full w-4/5 rounded-full bg-linear-to-r from-violet-300 via-violet-200 to-violet-300 dark:from-violet-700 dark:via-violet-600 dark:to-violet-700 animate-pulse" />
      </div>
    </div>
  </div>
);
