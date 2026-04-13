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
    studentId: "",
    admissionYear: currentYear,
    hostel: "",
    wing: "",
    roomNo: "",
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
        hostel:  form.role === "student" ? form.hostel : undefined,
        wing:    form.role === "student" ? form.wing : undefined,
        roomNo:  form.role === "student" ? form.roomNo : undefined,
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

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30";

  return (
    <AuthShell
      title="Create account"
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400" to="/login">
            Login
          </Link>
        </>
      }
    >
      <form className="space-y-3.5" onSubmit={handleSubmit}>
        {/* Role toggle */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Register as</label>
          <div className="grid grid-cols-2 gap-3">
            {["student", "admin"].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, role }))}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all capitalize ${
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

        {/* Full name + Email */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Full name</label>
            <input
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Email</label>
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
        </div>

        {/* Password */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Password</label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange}
            placeholder="At least 6 characters"
            className={inputClass}
          />
        </div>

        {/* Student-only fields */}
        {form.role === "student" ? (
          <>
            {/* Student ID + Admission year */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Student ID</label>
                <input
                  name="studentId"
                  required
                  value={form.studentId}
                  onChange={handleChange}
                  placeholder="e.g. 230045"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Admission year</label>
                <input
                  name="admissionYear"
                  type="number"
                  min="2000"
                  max={currentYear}
                  required
                  value={form.admissionYear}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Hostel */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Hostel</label>
              <select name="hostel" required value={form.hostel} onChange={handleChange} className={inputClass}>
                <option value="">Select hostel</option>
                <option value="Visvesvaraya">Visvesvaraya</option>
                <option value="APJ">APJ</option>
                <option value="SN Bose">SN Bose</option>
              </select>
            </div>

            {/* Wing + Room No */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Wing</label>
                <select name="wing" required value={form.wing} onChange={handleChange} className={inputClass}>
                  <option value="">Select</option>
                  {["A", "B", "C", "D"].map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">Room No</label>
                <input
                  name="roomNo"
                  required
                  value={form.roomNo}
                  onChange={handleChange}
                  placeholder="e.g. 010"
                  maxLength={3}
                  className={inputClass}
                />
              </div>
            </div>
            {form.roomNo && (
              <p className="text-xs text-gray-400 dark:text-slate-500 -mt-3">
                Full room: <span className="font-semibold text-violet-600 dark:text-violet-400">{form.roomNo}{form.wing}</span>
                {" · "}Floor: <span className="font-semibold">{form.roomNo[0] === "0" ? "Ground" : `${form.roomNo[0]}${["st","nd","rd"][+form.roomNo[0]-1] || "th"}`}</span>
              </p>
            )}
          </>
        ) : null}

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
          {loading ? "Creating account…" : `Sign up as ${form.role === "student" ? "Student" : "Admin"}`}
        </button>
      </form>
    </AuthShell>
  );
};
