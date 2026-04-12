import { supabase } from "../config/supabase.js";
import { mapQuery } from "../utils/mappers.js";

const QUERY_WITH_STUDENT_LAUNDRY = `
  *,
  student:student_id (
    id, name, student_id, hostel, wing, room_no, floor
  ),
  laundry:laundry_id (
    id,
    clothes_details,
    status,
    submitted_at
  )
`;

const QUERY_WITH_LAUNDRY = `
  *,
  laundry:laundry_id (
    id,
    clothes_details,
    status,
    submitted_at
  )
`;

export const createQuery = async (req, res) => {
  try {
    const { subject, description, laundryId } = req.body;

    if (!subject?.trim() || !description?.trim()) {
      return res.status(400).json({ message: "Subject and description are required" });
    }

    if (laundryId) {
      const { data: laundry } = await supabase
        .from("laundry")
        .select("id")
        .eq("id", laundryId)
        .eq("student_id", req.user.id)
        .single();

      if (!laundry) {
        return res.status(404).json({ message: "Laundry entry not found for this student" });
      }
    }

    const { data: query, error } = await supabase
      .from("queries")
      .insert({
        student_id: req.user.id,
        laundry_id: laundryId || null,
        subject: subject.trim(),
        description: description.trim(),
      })
      .select(QUERY_WITH_LAUNDRY)
      .single();

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.status(201).json(mapQuery(query));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not create query" });
  }
};

export const getMyQueries = async (req, res) => {
  try {
    const { data: queries, error } = await supabase
      .from("queries")
      .select(QUERY_WITH_LAUNDRY)
      .eq("student_id", req.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json(queries.map(mapQuery));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch queries" });
  }
};

export const getQueriesByStudent = async (req, res) => {
  try {
    const { data: student } = await supabase
      .from("users")
      .select("id")
      .eq("student_id", req.params.studentId)
      .eq("role", "student")
      .single();

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const { data: queries, error } = await supabase
      .from("queries")
      .select(QUERY_WITH_LAUNDRY)
      .eq("student_id", student.id)
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json(queries.map(mapQuery));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch queries" });
  }
};

// GET /api/queries/all  — admin sees every query with student info
export const getAllQueries = async (req, res) => {
  try {
    const { status } = req.query;

    let query = supabase
      .from("queries")
      .select(QUERY_WITH_STUDENT_LAUNDRY)
      .order("created_at", { ascending: false });

    if (status) query = query.eq("status", status);

    const { data: queries, error } = await query;

    if (error) return res.status(500).json({ message: error.message });

    return res.json(
      queries.map((q) => ({
        ...mapQuery(q),
        student: q.student
          ? {
              id: q.student.id,
              name: q.student.name,
              studentId: q.student.student_id,
              hostel: q.student.hostel,
              wing: q.student.wing,
              roomNo: q.student.room_no,
              floor: q.student.floor,
            }
          : null,
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch queries" });
  }
};

export const updateQueryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Open", "Reviewing", "Resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid query status" });
    }

    const { data: existing } = await supabase
      .from("queries")
      .select("id")
      .eq("id", req.params.id)
      .single();

    if (!existing) {
      return res.status(404).json({ message: "Query not found" });
    }

    const { data: query, error } = await supabase
      .from("queries")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", req.params.id)
      .select(QUERY_WITH_LAUNDRY)
      .single();

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json(mapQuery(query));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not update query" });
  }
};
