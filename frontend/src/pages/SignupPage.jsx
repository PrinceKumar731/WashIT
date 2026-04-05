import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthShell } from "../components/AuthShell";
import { useAuth } from "../hooks/useAuth";

export const SignupPage = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    admissionYear: currentYear,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...form,
        admissionYear: form.role === "student" ? Number(form.admissionYear) : undefined,
      };
      const result = await signup(payload);
      navigate(result.user.role === "admin" ? "/admin/scanner" : "/student/overview", {
        replace: true,
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-medium text-sky-600 dark:text-sky-300" to="/login">
            Login
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Register as</label>
          <div className="grid grid-cols-2 gap-3">
            {["student", "admin"].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, role }))}
                className={`rounded-[18px] border px-4 py-3 text-sm font-semibold transition-colors ${
                  form.role === role
                    ? "border-slate-900 bg-slate-900 text-white dark:border-slate-200 dark:bg-slate-100 dark:text-slate-900"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {role === "student" ? "Student" : "Admin"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Full name</label>
          <input
            name="name"
            required
            value={form.name}
            onChange={handleChange}
            className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Email</label>
          <input
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Password</label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange}
            className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
          />
        </div>
        {form.role === "student" ? (
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Admission year</label>
            <input
              name="admissionYear"
              type="number"
              min="2000"
              max={currentYear}
              required
              value={form.admissionYear}
              onChange={handleChange}
              className="w-full rounded-[18px] border border-slate-200 bg-white px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500"
            />
          </div>
        ) : null}
        {error ? <p className="text-sm text-rose-600 dark:text-rose-300">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-[18px] bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          {loading ? "Creating account..." : `Sign up as ${form.role === "student" ? "Student" : "Admin"}`}
        </button>
      </form>
    </AuthShell>
  );
};
