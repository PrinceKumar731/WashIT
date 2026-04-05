import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { ThemeToggle } from "./ThemeToggle";
import aitLogoLight from "../assets/ait-logo-light.png";
import aitLogoDark from "../assets/ait-logo-dark.png";

export const Layout = ({ title, subtitle, navItems = [], children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen overflow-hidden px-4 py-7 text-slate-800 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-120px] top-[-80px] h-72 w-72 rounded-full bg-slate-300/18 blur-3xl dark:bg-slate-500/10" />
        <div className="absolute right-[-80px] top-[120px] h-72 w-72 rounded-full bg-sky-200/14 blur-3xl dark:bg-slate-400/8" />
        <div className="absolute bottom-[-80px] left-[25%] h-80 w-80 rounded-full bg-stone-300/14 blur-3xl dark:bg-slate-600/8" />
      </div>
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 rounded-[28px] border border-slate-200/70 bg-white/88 px-6 py-6 shadow-[0_12px_34px_rgba(15,23,42,0.06)] backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/82 dark:shadow-[0_14px_34px_rgba(2,6,23,0.32)] xl:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link
                to={user?.role === "admin" ? "/admin/scanner" : "/student/overview"}
                className="inline-flex items-center gap-3 rounded-[18px] bg-slate-100 px-3 py-2 text-xs font-semibold tracking-[0.18em] text-slate-600 uppercase dark:bg-slate-800 dark:text-slate-300"
              >
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] bg-white dark:bg-slate-900">
                  <img src={aitLogoLight} alt="AIT logo" className="h-8 w-8 object-contain dark:hidden" />
                  <img src={aitLogoDark} alt="AIT logo" className="hidden h-8 w-8 object-contain dark:block" />
                </span>
                <span className="text-sm font-semibold tracking-normal text-slate-700 normal-case dark:text-slate-200">
                  WashIT
                </span>
              </Link>
              <h1 className="mt-4 text-[2rem] font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
              {subtitle ? <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-300/90">{subtitle}</p> : null}
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              {user ? (
                <>
                <div className="rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-3 text-right shadow-[0_4px_12px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-800">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user.name}</p>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="rounded-[20px] border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  Logout
                </button>
                </>
              ) : null}
            </div>
          </div>
          {navItems.length ? (
            <nav className="mt-6 flex flex-wrap gap-2.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-slate-900 text-white shadow-[0_6px_18px_rgba(15,23,42,0.14)] dark:bg-slate-100 dark:text-slate-900 dark:shadow-none"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          ) : null}
        </header>
        {children}
      </div>
    </div>
  );
};
