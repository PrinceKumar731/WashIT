import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";

export const useStudentDashboard = () => {
  const [dashboard, setDashboard] = useState({ student: null, laundry: [], queries: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchDashboard = async (showLoader = false) => {
      if (showLoader && mounted) {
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

  const stats = useMemo(() => {
    const entries = dashboard.laundry;
    return {
      total: entries.length,
      active: entries.filter((item) => item.status !== "Delivered").length,
      ready: entries.filter((item) => item.status === "Ready").length,
      queries: dashboard.queries.length,
    };
  }, [dashboard]);

  return { dashboard, setDashboard, loading, error, setError, stats };
};
