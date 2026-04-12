const configs = {
  sky: {
    bg: "bg-sky-500",
    ring: "ring-sky-400/30",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 17.48 4H6.52a2 2 0 0 0-1.8 1.11z"/>
      </svg>
    ),
  },
  amber: {
    bg: "bg-amber-400",
    ring: "ring-amber-300/30",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
  emerald: {
    bg: "bg-emerald-500",
    ring: "ring-emerald-400/30",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>
    ),
  },
  rose: {
    bg: "bg-rose-500",
    ring: "ring-rose-400/30",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
};

export const StatCard = ({ label, value, tone = "sky", detail }) => {
  const { bg, ring, icon } = configs[tone] || configs.sky;

  return (
    <div className={`${bg} rounded-2xl p-5 text-white shadow-lg ring-1 ${ring} relative overflow-hidden`}>
      {/* Decorative background circles */}
      <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-6 -bottom-6 h-16 w-16 rounded-full bg-white/10" />

      <div className="relative">
        <div className="h-10 w-10 rounded-xl bg-white/25 flex items-center justify-center mb-4">
          {icon}
        </div>
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        <p className="mt-1 text-sm font-semibold text-white/90">{label}</p>
        {detail && <p className="mt-0.5 text-xs text-white/65">{detail}</p>}
      </div>
    </div>
  );
};
