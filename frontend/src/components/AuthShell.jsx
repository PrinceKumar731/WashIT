import { ThemeToggle } from "./ThemeToggle";
import aitLogoLight from "../assets/ait-logo-light.png";
import aitLogoDark from "../assets/ait-logo-dark.png";


export const AuthShell = ({ title, subtitle, children, footer }) => {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl shadow-2xl grid lg:grid-cols-[1.1fr_0.9fr]">

        {/* ── Left: Branding panel ── */}
        <section className="hidden lg:flex bg-linear-to-br from-violet-700 via-violet-600 to-purple-700 px-10 py-12 flex-col items-center justify-center text-white relative overflow-hidden">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -left-12 -bottom-12 h-48 w-48 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute right-16 bottom-24 h-32 w-32 rounded-full bg-white/5" />

          <div className="relative text-center">
            {/* Logo */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="h-11 w-11 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0">
                <img src={aitLogoLight} alt="WashIT" className="h-8 w-8 object-contain" />
              </div>
              <span className="font-bold text-2xl tracking-tight">WashIT</span>
            </div>

            {/* Headline */}
            <h2 className="text-4xl font-bold leading-tight">
              Smart Laundry<br />Management
            </h2>
            <p className="mt-4 text-violet-300 text-xs">AIT Campus · WashIT v1.0</p>
          </div>
        </section>

        {/* ── Right: Form panel ── */}
        <section className="bg-white dark:bg-slate-900 px-7 py-8 flex flex-col justify-center overflow-y-auto max-h-screen">
          {/* Mobile branding (only visible < lg) */}
          <div className="flex items-center justify-between mb-6 lg:hidden">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-violet-700 flex items-center justify-center">
                <img src={aitLogoDark} className="h-6 w-6 object-contain" alt="WashIT" />
              </div>
              <span className="font-bold text-violet-700 dark:text-violet-400 text-lg">WashIT</span>
            </div>
            <ThemeToggle compact />
          </div>

          <div className="max-w-sm mx-auto w-full">
            <div className="flex items-start justify-between mb-7">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
                {subtitle && <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{subtitle}</p>}
              </div>
              <div className="hidden lg:block mt-1">
                <ThemeToggle compact />
              </div>
            </div>

            {children}

            {footer && (
              <p className="mt-6 text-center text-sm text-gray-500 dark:text-slate-400">{footer}</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
