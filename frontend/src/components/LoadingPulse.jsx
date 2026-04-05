export const LoadingPulse = ({ title = "Loading", subtitle = "Please wait while we prepare your dashboard." }) => (
  <div className="rounded-[24px] border border-slate-200/80 bg-white/92 p-8 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur dark:border-slate-800 dark:bg-slate-900/82 dark:shadow-[0_10px_30px_rgba(2,6,23,0.32)]">
    <div className="flex items-center gap-4">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full bg-slate-200/80 animate-ping dark:bg-slate-700/70" />
        <div className="absolute inset-2 rounded-full bg-linear-to-br from-slate-500 to-slate-400 dark:from-slate-300 dark:to-slate-500" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-300">{subtitle}</p>
      </div>
    </div>
    <div className="mt-6 space-y-3">
      <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-3 w-2/3 rounded-full bg-linear-to-r from-slate-400 via-slate-300 to-slate-400 animate-[pulse_1.8s_ease-in-out_infinite]" />
      </div>
      <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-3 w-1/2 rounded-full bg-linear-to-r from-slate-300 via-slate-200 to-slate-300 animate-[pulse_2s_ease-in-out_infinite] dark:from-slate-600 dark:via-slate-500 dark:to-slate-600" />
      </div>
    </div>
  </div>
);
