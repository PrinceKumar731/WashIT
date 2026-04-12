import { supabase } from "../config/supabase.js";
import { mapLaundry, mapQuery } from "../utils/mappers.js";

const QUERY_WITH_LAUNDRY = `
  *,
  laundry:laundry_id (
    id,
    clothes_details,
    status,
    submitted_at
  )
`;

export const getStudentByStudentId = async (req, res) => {
  try {
    const { data: student } = await supabase
      .from("users")
      .select("id, name, email, role, student_id, admission_year, hostel, wing, room_no, floor")
      .eq("student_id", req.params.studentId)
      .eq("role", "student")
      .single();

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const [{ data: laundry }, { data: queries }] = await Promise.all([
      supabase
        .from("laundry")
        .select("*")
        .eq("student_id", student.id)
        .order("submitted_at", { ascending: false }),
      supabase
        .from("queries")
        .select(QUERY_WITH_LAUNDRY)
        .eq("student_id", student.id)
        .order("created_at", { ascending: false }),
    ]);

    return res.json({
      student: {
        _id: student.id,
        id: student.id,
        name: student.name,
        email: student.email,
        role: student.role,
        studentId: student.student_id,
        admissionYear: student.admission_year,
        hostel: student.hostel,
        wing: student.wing,
        roomNo: student.room_no,
        floor: student.floor,
      },
      laundry: (laundry || []).map(mapLaundry),
      queries: (queries || []).map(mapQuery),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch student" });
  }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const [{ data: laundry }, { data: queries }] = await Promise.all([
      supabase
        .from("laundry")
        .select("*")
        .eq("student_id", req.user.id)
        .order("submitted_at", { ascending: false }),
      supabase
        .from("queries")
        .select(QUERY_WITH_LAUNDRY)
        .eq("student_id", req.user.id)
        .order("created_at", { ascending: false }),
    ]);

    return res.json({
      student: req.user,
      laundry: (laundry || []).map(mapLaundry),
      queries: (queries || []).map(mapQuery),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch dashboard" });
  }
};
