import { ThemeToggle } from "./ThemeToggle";
import aitLogoLight from "../assets/ait-logo-light.png";
import aitLogoDark from "../assets/ait-logo-dark.png";

export const AuthShell = ({ title, subtitle, children, footer }) => {
  return (
  <div className="flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 text-slate-800 dark:text-slate-100">
    <div className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute left-[-80px] top-[-80px] h-80 w-80 rounded-full bg-slate-300/16 blur-3xl dark:bg-slate-500/10" />
      <div className="absolute right-[-80px] top-[20%] h-80 w-80 rounded-full bg-sky-200/12 blur-3xl dark:bg-slate-400/8" />
      <div className="absolute bottom-[-120px] left-[30%] h-96 w-96 rounded-full bg-stone-300/14 blur-3xl dark:bg-slate-600/8" />
    </div>
    <div className="grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/94 shadow-[0_14px_40px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/88 dark:shadow-[0_16px_40px_rgba(2,6,23,0.34)] lg:grid-cols-[1.1fr_0.9fr]">
      <section className="flex items-center justify-center bg-linear-to-br from-slate-900 via-slate-800 to-slate-700 px-8 py-10 text-white sm:px-10 lg:px-12">
        <div className="text-center">
          <div className="inline-flex items-center justify-center rounded-[28px] border border-white/10 bg-white/5 px-6 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.22)]">
            <span className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-[22px] bg-white p-3">
              <img src={aitLogoLight} alt="AIT logo" className="h-full w-full object-contain dark:hidden" />
              <img src={aitLogoDark} alt="AIT logo" className="hidden h-full w-full object-contain dark:block" />
            </span>
          </div>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            WashIT
          </h1>
        </div>
      </section>
      <section className="px-6 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-md">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[1.9rem] font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">{subtitle}</p>
            </div>
            <ThemeToggle compact />
          </div>
          <div className="mt-8 space-y-1">{children}</div>
          {footer ? <div className="mt-6 text-sm text-slate-500 dark:text-slate-300">{footer}</div> : null}
        </div>
      </section>
    </div>
  </div>
  );
};
