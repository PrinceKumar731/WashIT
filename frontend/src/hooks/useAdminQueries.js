import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

export const useAdminQueries = () => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchQueries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/queries/all");
      setQueries(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQueries(); }, [fetchQueries]);

  const updateQueryStatus = useCallback(async (queryId, status) => {
    const updated = await apiRequest(`/queries/${queryId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setQueries((prev) => prev.map((q) => (q._id === queryId ? { ...q, ...updated } : q)));
    return updated;
  }, []);

  return { queries, loading, error, setError, fetchQueries, updateQueryStatus };
};
