export const StatCard = ({ label, value, tone = "sky", detail }) => {
  const tones = {
    sky: "from-slate-50 to-slate-100/70 border-slate-200 text-slate-600 dark:from-slate-900 dark:to-slate-800 dark:border-slate-700 dark:text-slate-300",
    amber: "from-stone-50 to-amber-50/50 border-stone-200 text-stone-600 dark:from-slate-900 dark:to-slate-800 dark:border-slate-700 dark:text-slate-300",
    emerald: "from-slate-50 to-emerald-50/45 border-slate-200 text-slate-600 dark:from-slate-900 dark:to-slate-800 dark:border-slate-700 dark:text-slate-300",
    rose: "from-slate-50 to-rose-50/45 border-slate-200 text-slate-600 dark:from-slate-900 dark:to-slate-800 dark:border-slate-700 dark:text-slate-300",
  };

  return (
    <div className={`rounded-[22px] border bg-linear-to-br ${tones[tone]} p-5 shadow-[0_8px_22px_rgba(15,23,42,0.04)]`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">{label}</p>
      <p className="mt-3 text-[2rem] font-semibold tracking-tight text-slate-900 dark:text-white">{value}</p>
      {detail ? <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">{detail}</p> : null}
    </div>
  );
};
