import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthShell } from "../components/AuthShell";
import { useAuth } from "../hooks/useAuth";

export const LoginPage = () => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await login({ email: form.email, password: form.password });

      if (result.user.role !== form.role) {
        logout();
        throw new Error(`This account is registered as ${result.user.role}, not ${form.role}.`);
      }

      const destination =
        location.state?.from?.pathname ||
        (result.user.role === "admin" ? "/admin/scanner" : "/student/overview");
      navigate(destination, { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30";

  return (
    <AuthShell
      title="Welcome back"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link className="font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400" to="/signup">
            Create one
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        {/* Role toggle */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">Login as</label>
          <div className="grid grid-cols-2 gap-3">
            {["student", "admin"].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, role }))}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all capitalize ${
                  form.role === role
                    ? "border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-200 dark:shadow-violet-900/30"
                    : "border-gray-200 bg-white text-gray-600 hover:border-violet-300 hover:bg-violet-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-violet-700"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">Email</label>
          <input
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        {/* Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">Password</label>
          <input
            name="password"
            type="password"
            required
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            className={inputClass}
          />
        </div>

        {/* Error */}
        {error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition-all hover:bg-violet-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-violet-900/30"
        >
          {loading ? "Signing in…" : `Login as ${form.role === "student" ? "Student" : "Admin"}`}
        </button>
      </form>
    </AuthShell>
  );
};
