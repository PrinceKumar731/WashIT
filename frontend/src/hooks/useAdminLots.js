import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

export const useAdminLots = () => {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLots = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/lots");
      setLots(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLots(); }, [fetchLots]);

  const advanceLot = useCallback(async (lotId, nextStatus) => {
    const updated = await apiRequest(`/lots/${lotId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus }),
    });
    setLots((prev) => prev.map((l) => (l._id === lotId ? { ...l, ...updated } : l)));
    return updated;
  }, []);

  const fetchLotEntries = useCallback(async (lotId) => {
    return await apiRequest(`/lots/${lotId}`);
  }, []);

  return { lots, setLots, loading, error, setError, fetchLots, advanceLot, fetchLotEntries };
};
