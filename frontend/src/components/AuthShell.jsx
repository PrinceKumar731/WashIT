export const AuthShell = ({ title, subtitle, children, footer }) => (
  <div className="flex min-h-screen items-center justify-center px-4 py-8">
    <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-slate-200/80 bg-white/90 shadow-xl shadow-slate-200/40 backdrop-blur lg:grid-cols-[1.05fr_0.95fr]">
      <section className="bg-slate-900 px-8 py-10 text-white sm:px-10 lg:px-12">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-200">
          Laundry Management
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight">
          Smart laundry tracking with student QR identity.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
          Students can view laundry progress instantly, while admins scan QR codes and manage the full wash cycle from a single dashboard.
        </p>
      </section>
      <section className="px-6 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-md">
          <h2 className="text-3xl font-semibold text-slate-900">{title}</h2>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-6 text-sm text-slate-500">{footer}</div> : null}
        </div>
      </section>
    </div>
  </div>
);
