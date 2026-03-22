import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Layout } from "../components/Layout";
import { LaundryTable } from "../components/LaundryTable";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../lib/api";

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState({ student: null, laundry: [] });
  const [qrCode, setQrCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchDashboard = async (showLoader = false) => {
      if (showLoader) {
        setLoading(true);
      }

      try {
        const data = await apiRequest("/students/dashboard");
        if (mounted) {
          setDashboard(data);
          setError("");
        }
      } catch (dashboardError) {
        if (mounted) {
          setError(dashboardError.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard(true);
    const intervalId = setInterval(() => fetchDashboard(false), 15000);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!user?.studentId) {
      return;
    }

    const qrPayload = JSON.stringify({
      studentId: user.studentId,
      name: user.name,
      role: "student",
    });

    QRCode.toDataURL(qrPayload, {
      width: 220,
      margin: 1,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then(setQrCode)
      .catch(() => setError("Unable to generate QR code"));
  }, [user]);

  return (
    <Layout
      title="Student Dashboard"
      subtitle="View your QR identity and track every laundry submission in one place."
    >
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">Student QR</p>
          <h2 className="mt-3 text-xl font-semibold text-slate-900">{user?.name}</h2>
          <div className="mt-2 space-y-1 text-sm text-slate-500">
            <p>Student ID: {user?.studentId}</p>
            <p>Email: {user?.email}</p>
          </div>
          <div className="mt-6 rounded-3xl bg-slate-50 p-5">
            {qrCode ? (
              <img src={qrCode} alt="Student QR code" className="mx-auto w-full max-w-[220px]" />
            ) : (
              <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">
                Generating QR...
              </div>
            )}
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-500">
            Present this QR code to the laundry admin. It encodes your `studentId`, name, and role in JSON format.
          </p>
        </section>

        <section className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">
                  Laundry History
                </p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900">
                  Submitted items and delivery progress
                </h2>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-wide text-slate-500">Total entries</p>
                <p className="text-2xl font-semibold text-slate-900">{dashboard.laundry.length}</p>
              </div>
            </div>
          </div>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          {loading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">
              Loading dashboard...
            </div>
          ) : (
            <LaundryTable entries={dashboard.laundry} />
          )}
        </section>
      </div>
    </Layout>
  );
};
