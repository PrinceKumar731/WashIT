import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { ThemeToggle } from "./ThemeToggle";
import aitLogoLight from "../assets/ait-logo-light.png";
import aitLogoDark from "../assets/ait-logo-dark.png";

const routeIcons = {
  "/student/overview": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  "/student/history": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  "/student/queries": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  "/admin/scanner": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>
      <rect x="7" y="7" width="10" height="10" rx="1"/>
    </svg>
  ),
  "/admin/laundry": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 17.48 4H6.52a2 2 0 0 0-1.8 1.11z"/>
    </svg>
  ),
  "/admin/queries": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
};

export const Layout = ({ title, subtitle, navItems = [], children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(
    () => sessionStorage.getItem("sidebar_collapsed") === "true"
  );

  const toggleCollapsed = () =>
    setCollapsed((v) => {
      sessionStorage.setItem("sidebar_collapsed", String(!v));
      return !v;
    });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "??";

  const sidebarW = collapsed ? "w-[64px]" : "w-[220px]";
  const mainML   = collapsed ? "md:ml-[64px]" : "md:ml-[220px]";

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-slate-950">
      {/* ── Sidebar (desktop) ── */}
      <aside className={`hidden md:flex fixed left-0 top-0 h-full ${sidebarW} bg-violet-700 dark:bg-violet-950 flex-col z-30 shadow-xl transition-all duration-200`}>
        {/* Logo — click to collapse/expand */}
        <button
          type="button"
          onClick={toggleCollapsed}
          className={`flex items-center gap-3 px-4 py-5 border-b border-violet-600/50 hover:bg-violet-600/30 transition-colors w-full ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <div className="h-9 w-9 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
            <img src={aitLogoLight} alt="WashIT" className="h-6 w-6 object-contain" />
          </div>
          {!collapsed && <span className="text-white font-bold text-xl tracking-tight truncate">WashIT</span>}
        </button>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all ${collapsed ? "justify-center" : ""} ${
                  isActive
                    ? "bg-white text-violet-700 shadow-md"
                    : "text-violet-100 hover:bg-violet-600/70 hover:text-white"
                }`
              }
            >
              {routeIcons[item.to]}
              {!collapsed && item.label}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="p-3 border-t border-violet-600/50">
          {!collapsed && (
            <div className="flex items-center gap-3 px-2 mb-3">
              <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-semibold truncate leading-tight">{user?.name}</p>
                <p className="text-violet-300 text-xs capitalize mt-0.5">{user?.role}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Sign out"
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-violet-100 hover:bg-violet-600/70 hover:text-white transition-colors ${collapsed ? "justify-center" : ""}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className={`flex-1 ${mainML} flex flex-col min-h-screen transition-all duration-200`}>
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between shadow-sm">
          <Link
            to={user?.role === "admin" ? "/admin/scanner" : "/student/overview"}
            className="flex items-center gap-2"
          >
            <div className="h-8 w-8 rounded-xl bg-violet-700 flex items-center justify-center shadow-sm">
              <img src={aitLogoDark} className="h-5 w-5 object-contain" alt="WashIT" />
            </div>
            <span className="font-bold text-violet-700 dark:text-violet-400 text-lg">WashIT</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="h-8 w-8 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center text-violet-700 dark:text-violet-300 font-semibold text-xs">
              {initials}
            </div>
          </div>
        </header>

        {/* Mobile nav tabs */}
        {navItems.length > 0 && (
          <nav className="md:hidden bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-3 flex gap-0 overflow-x-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `shrink-0 flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? "border-violet-600 text-violet-700 dark:text-violet-400 dark:border-violet-500"
                      : "border-transparent text-gray-500 hover:text-gray-700 dark:text-slate-400"
                  }`
                }
              >
                {routeIcons[item.to]}
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Desktop top bar */}
        <header className="hidden md:flex sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-6 py-4 items-center justify-between shadow-sm">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h1>
            {subtitle && (
              <p className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200 dark:border-slate-700">
              <div className="h-9 w-9 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center text-violet-700 dark:text-violet-300 font-semibold text-sm shrink-0">
                {initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6">
          <div className="md:hidden mb-4">
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h1>
            {subtitle && <p className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};
