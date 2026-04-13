import { supabase } from "../config/supabase.js";
import { mapLaundry } from "../utils/mappers.js";

const allowedStatuses = ["Collected", "Washing", "Ready", "Delivered"];
const statusFlow = {
  Collected: "Washing",
  Washing: "Ready",
  Ready: "Delivered",
  Delivered: null,
};

export const addLaundryEntry = async (req, res) => {
  try {
    const { studentId, clothesDetails, count, lotId, deliveryDate } = req.body;

    if (!studentId || !clothesDetails?.trim() || !count || !lotId || !deliveryDate) {
      return res.status(400).json({ message: "studentId, clothesDetails, count, lotId and deliveryDate are required" });
    }

    if (Number(count) < 1) {
      return res.status(400).json({ message: "Count must be at least 1" });
    }

    const { data: student } = await supabase
      .from("users")
      .select("id")
      .eq("student_id", studentId)
      .eq("role", "student")
      .single();

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Verify lot exists
    const { data: lot } = await supabase
      .from("lots")
      .select("id, status")
      .eq("id", lotId)
      .single();

    if (!lot) {
      return res.status(404).json({ message: "Lot not found" });
    }

    const { data: laundry, error } = await supabase
      .from("laundry")
      .insert({
        student_id: student.id,
        clothes_details: clothesDetails.trim(),
        count: Number(count),
        status: lot.status,          // entry inherits lot status
        lot_id: lotId,
        submitted_at: new Date().toISOString(),
        delivery_date: deliveryDate,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.status(201).json(mapLaundry(laundry));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not add laundry entry" });
  }
};

export const updateLaundryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const { data: laundry } = await supabase
      .from("laundry")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (!laundry) {
      return res.status(404).json({ message: "Laundry entry not found" });
    }

    const nextAllowedStatus = statusFlow[laundry.status];

    if (nextAllowedStatus !== status) {
      return res.status(400).json({
        message: nextAllowedStatus
          ? `Status can only move from ${laundry.status} to ${nextAllowedStatus}`
          : "Delivered items cannot be updated further",
      });
    }

    const { data: updated, error } = await supabase
      .from("laundry")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json(mapLaundry(updated));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not update status" });
  }
};

export const getLaundryByStudent = async (req, res) => {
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

    if (req.user.role === "student" && req.user.studentId !== req.params.studentId) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { data: laundry, error } = await supabase
      .from("laundry")
      .select("*")
      .eq("student_id", student.id)
      .order("submitted_at", { ascending: false });

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json(laundry.map(mapLaundry));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch laundry" });
  }
};
