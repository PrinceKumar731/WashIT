import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export const Layout = ({ title, subtitle, children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen px-4 py-6 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 rounded-3xl border border-slate-200/80 bg-white/90 px-6 py-5 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link
                to={user?.role === "admin" ? "/admin" : "/student"}
                className="text-sm font-semibold tracking-[0.2em] text-sky-600 uppercase"
              >
                Laundry Management System
              </Link>
              <h1 className="mt-2 text-2xl font-semibold text-slate-900">{title}</h1>
              {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
            </div>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-slate-50 px-4 py-2 text-right">
                  <p className="text-sm font-medium text-slate-700">{user.name}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-500">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </header>
        {children}
      </div>
    </div>
  );
};
