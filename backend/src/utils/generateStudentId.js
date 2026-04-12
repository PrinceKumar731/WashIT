import { supabase } from "../config/supabase.js";

export const generateStudentId = async (admissionYear) => {
  const prefix = String(admissionYear).slice(-2);
  const start = `${prefix}0000`;
  const end = `${prefix}9999`;

  const { data } = await supabase
    .from("users")
    .select("student_id")
    .eq("role", "student")
    .gte("student_id", start)
    .lte("student_id", end)
    .order("student_id", { ascending: false })
    .limit(1);

  const nextSequence = data?.length > 0
    ? Number(data[0].student_id.slice(2)) + 1
    : 1;

  return `${prefix}${String(nextSequence).padStart(4, "0")}`;
};
