import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";
import { getSelectedStudentId, setSelectedStudentId } from "../lib/adminSelection";

export const useAdminSelectedStudent = () => {
  const [studentData, setStudentData] = useState(null);
  const [laundryEntries, setLaundryEntries] = useState([]);
  const [queries, setQueries] = useState([]);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [error, setError] = useState("");

  const fetchStudent = useCallback(async (studentId, { persist = true } = {}) => {
    if (!studentId) {
      setStudentData(null);
      setLaundryEntries([]);
      setQueries([]);
      return null;
    }

    setLoadingStudent(true);
    setError("");

    try {
      const data = await apiRequest(`/students/${studentId}`);
      setStudentData(data.student);
      setLaundryEntries(data.laundry || []);
      setQueries(data.queries || []);

      if (persist) {
        setSelectedStudentId(studentId);
      }

      return data;
    } catch (studentError) {
      setStudentData(null);
      setLaundryEntries([]);
      setQueries([]);
      setError(studentError.message);
      return null;
    } finally {
      setLoadingStudent(false);
    }
  }, []);

  useEffect(() => {
    const savedStudentId = getSelectedStudentId();
    if (savedStudentId) {
      fetchStudent(savedStudentId, { persist: false });
    }
  }, [fetchStudent]);

  const stats = useMemo(
    () => ({
      entries: laundryEntries.length,
      ready: laundryEntries.filter((entry) => entry.status === "Ready").length,
      activeQueries: queries.filter((query) => query.status !== "Resolved").length,
      collected: laundryEntries.filter((entry) => entry.status === "Collected").length,
    }),
    [laundryEntries, queries]
  );

  return {
    studentData,
    setStudentData,
    laundryEntries,
    setLaundryEntries,
    queries,
    setQueries,
    loadingStudent,
    error,
    setError,
    fetchStudent,
    stats,
  };
};
