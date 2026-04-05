import { useState } from "react";
import { Layout } from "../components/Layout";
import { LaundryTable } from "../components/LaundryTable";
import { LoadingPulse } from "../components/LoadingPulse";
import { useAdminSelectedStudent } from "../hooks/useAdminSelectedStudent";
import { apiRequest } from "../lib/api";

const adminNav = [
  { to: "/admin/scanner", label: "Scanner" },
  { to: "/admin/laundry", label: "Laundry" },
  { to: "/admin/queries", label: "Queries" },
];

const initialForm = {
  clothesDetails: "",
  count: 1,
  submittedAt: new Date().toISOString().split("T")[0],
  deliveryDate: "",
  status: "Pending",
};

export const AdminLaundryPage = () => {
  const { studentData, laundryEntries, setLaundryEntries, loadingStudent, error, setError } =
    useAdminSelectedStudent();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddLaundry = async (event) => {
    event.preventDefault();

    if (!studentData) {
      setError("Scan a student QR code first from the Scanner page.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const created = await apiRequest("/laundry", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          count: Number(form.count),
          studentId: studentData.studentId,
          submittedAt: form.submittedAt,
        }),
      });

      setLaundryEntries((prev) => [created, ...prev]);
      setForm({ ...initialForm, submittedAt: new Date().toISOString().split("T")[0] });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (entryId, status) => {
    setUpdatingId(entryId);
    setError("");

    try {
      const updated = await apiRequest(`/laundry/${entryId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setLaundryEntries((prev) => prev.map((entry) => (entry._id === entryId ? updated : entry)));
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <Layout
      title="Admin Laundry Management"
      navItems={adminNav}
    >
      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-700/60 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[420px_1fr]">
        <section className="rounded-[24px] border border-slate-200/80 bg-white/92 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur dark:border-slate-800 dark:bg-slate-900/82">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Add Laundry Entry</p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {studentData ? `New entry for ${studentData.name}` : "Select a student first"}
          </h3>
          <form className="mt-5 space-y-4" onSubmit={handleAddLaundry}>
            <input name="clothesDetails" required value={form.clothesDetails} onChange={handleFormChange} className="w-full rounded-[18px] border border-slate-200 px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500" placeholder="Clothes description" />
            <div className="grid gap-4 sm:grid-cols-2">
              <input name="count" type="number" min="1" required value={form.count} onChange={handleFormChange} className="w-full rounded-[18px] border border-slate-200 px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500" />
              <select name="status" value={form.status} onChange={handleFormChange} className="w-full rounded-[18px] border border-slate-200 px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500">
                <option value="Pending">Pending</option>
                <option value="Washing">Washing</option>
                <option value="Ready">Ready</option>
                <option value="Collected">Collected</option>
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input name="submittedAt" type="date" required value={form.submittedAt} onChange={handleFormChange} className="w-full rounded-[18px] border border-slate-200 px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500" />
              <input name="deliveryDate" type="date" required value={form.deliveryDate} onChange={handleFormChange} className="w-full rounded-[18px] border border-slate-200 px-4 py-3 outline-none transition-colors focus:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-slate-500" />
            </div>
            <button type="submit" disabled={submitting} className="w-full rounded-[18px] bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200">
              {submitting ? "Saving..." : "Add Laundry"}
            </button>
          </form>
        </section>

        <section>
          {loadingStudent ? (
            <LoadingPulse title="Loading Laundry Records" />
          ) : (
            <LaundryTable entries={laundryEntries} showActions onStatusChange={handleStatusChange} updatingId={updatingId} />
          )}
        </section>
      </div>
    </Layout>
  );
};
