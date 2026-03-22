import { useCallback, useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { LaundryTable } from "../components/LaundryTable";
import { ScannerPanel } from "../components/ScannerPanel";
import { apiRequest } from "../lib/api";

const initialForm = {
  clothesDetails: "",
  count: 1,
  submittedAt: new Date().toISOString().split("T")[0],
  deliveryDate: "",
  status: "Pending",
};

export const AdminDashboard = () => {
  const [studentData, setStudentData] = useState(null);
  const [laundryEntries, setLaundryEntries] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchStudent = useCallback(async (studentId) => {
    setLoadingStudent(true);
    setError("");

    try {
      const data = await apiRequest(`/students/${studentId}`);
      setStudentData(data.student);
      setLaundryEntries(data.laundry);
      setMessage(`Loaded profile for ${data.student.name}`);
    } catch (studentError) {
      setStudentData(null);
      setLaundryEntries([]);
      setError(studentError.message);
    } finally {
      setLoadingStudent(false);
    }
  }, []);

  const handleScanSuccess = useCallback(
    async (decodedText) => {
      try {
        const parsed = JSON.parse(decodedText);

        if (parsed.role !== "student" || !parsed.studentId) {
          throw new Error("Scanned QR code is not a valid student QR");
        }

        await fetchStudent(parsed.studentId);
      } catch (scanError) {
        setError(scanError.message || "Could not parse QR code");
      }
    },
    [fetchStudent]
  );

  useEffect(() => {
    if (!message) {
      return undefined;
    }

    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddLaundry = async (event) => {
    event.preventDefault();

    if (!studentData) {
      setError("Scan a student QR code before adding laundry");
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
      setForm({
        ...initialForm,
        submittedAt: new Date().toISOString().split("T")[0],
      });
      setMessage("Laundry entry added");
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
      setMessage("Status updated");
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <Layout
      title="Admin Dashboard"
      subtitle="Scan student QR codes, create laundry entries, and keep statuses current."
    >
      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
        <div className="space-y-6">
          <ScannerPanel onScanSuccess={handleScanSuccess} />

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">
                  Student Details
                </p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900">
                  {studentData ? studentData.name : "No student selected"}
                </h2>
              </div>
              {loadingStudent ? <span className="text-sm text-slate-500">Loading...</span> : null}
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-500">
              <p>Student ID: {studentData?.studentId || "-"}</p>
              <p>Email: {studentData?.email || "-"}</p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">
              Add Laundry Entry
            </p>
            <form className="mt-5 space-y-4" onSubmit={handleAddLaundry}>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Clothes description
                </label>
                <input
                  name="clothesDetails"
                  required
                  value={form.clothesDetails}
                  onChange={handleFormChange}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Count</label>
                  <input
                    name="count"
                    type="number"
                    min="1"
                    required
                    value={form.count}
                    onChange={handleFormChange}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Washing">Washing</option>
                    <option value="Ready">Ready</option>
                    <option value="Collected">Collected</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Date submitted</label>
                  <input
                    name="submittedAt"
                    type="date"
                    required
                    value={form.submittedAt}
                    onChange={handleFormChange}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Expected delivery
                  </label>
                  <input
                    name="deliveryDate"
                    type="date"
                    required
                    value={form.deliveryDate}
                    onChange={handleFormChange}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? "Saving..." : "Add Laundry"}
              </button>
            </form>
          </section>
        </div>

        <div className="space-y-4">
          {message ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          ) : null}
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">
                  Laundry Management
                </p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900">
                  {studentData ? `${studentData.name}'s laundry list` : "Scan a student QR code"}
                </h2>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-wide text-slate-500">Entries</p>
                <p className="text-2xl font-semibold text-slate-900">{laundryEntries.length}</p>
              </div>
            </div>
          </section>

          <LaundryTable
            entries={laundryEntries}
            showActions
            onStatusChange={handleStatusChange}
            updatingId={updatingId}
          />
        </div>
      </div>
    </Layout>
  );
};
