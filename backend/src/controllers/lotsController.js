import { supabase } from "../config/supabase.js";
import { mapLaundry } from "../utils/mappers.js";

const statusFlow = {
  Collected: "Washing",
  Washing: "Ready",
  Ready: "Delivered",
  Delivered: null,
};

// POST /api/lots
// Create lot for a hostel+wing+floor+date — or return existing one (upsert)
export const createOrGetLot = async (req, res) => {
  try {
    const { hostel, wing, floor, lotDate } = req.body;

    if (!hostel || !wing || floor === undefined || floor === null) {
      return res.status(400).json({ message: "hostel, wing and floor are required" });
    }

    const date = lotDate || new Date().toISOString().split("T")[0];

    // Try to find existing lot first
    const { data: existing } = await supabase
      .from("lots")
      .select("*")
      .eq("hostel", hostel)
      .eq("wing", wing)
      .eq("floor", floor)
      .eq("lot_date", date)
      .single();

    if (existing) {
      return res.json(mapLot(existing));
    }

    const { data: lot, error } = await supabase
      .from("lots")
      .insert({ hostel, wing, floor: Number(floor), lot_date: date })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.status(201).json(mapLot(lot));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not create lot" });
  }
};

// GET /api/lots?status=Pending
// Get all lots with entry count (admin view)
export const getAllLots = async (req, res) => {
  try {
    const { status } = req.query;

    let query = supabase
      .from("lots")
      .select("*, laundry(count)")
      .order("lot_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }

    const { data: lots, error } = await query;

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json(
      lots.map((l) => ({
        ...mapLot(l),
        entryCount: l.laundry?.[0]?.count ?? 0,
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch lots" });
  }
};

// GET /api/lots/:id
// Get single lot with all its laundry entries + student info
export const getLotById = async (req, res) => {
  try {
    const { data: lot } = await supabase
      .from("lots")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (!lot) {
      return res.status(404).json({ message: "Lot not found" });
    }

    const { data: entries, error } = await supabase
      .from("laundry")
      .select(`
        *,
        student:student_id (
          id, name, student_id, room_no, wing, floor
        )
      `)
      .eq("lot_id", req.params.id)
      .order("created_at", { ascending: true });

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    return res.json({
      lot: mapLot(lot),
      entries: entries.map((e) => ({
        ...mapLaundry(e),
        student: e.student
          ? {
              id: e.student.id,
              name: e.student.name,
              studentId: e.student.student_id,
              roomNo: e.student.room_no,
              wing: e.student.wing,
              floor: e.student.floor,
            }
          : null,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch lot" });
  }
};

// PATCH /api/lots/:id/status
// Update lot status AND cascade to all laundry entries in the lot
export const updateLotStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["Collected", "Washing", "Ready", "Delivered"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const { data: lot } = await supabase
      .from("lots")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (!lot) {
      return res.status(404).json({ message: "Lot not found" });
    }

    const next = statusFlow[lot.status];
    if (next !== status) {
      return res.status(400).json({
        message: next
          ? `Status can only move from ${lot.status} to ${next}`
          : "Delivered lots cannot be updated further",
      });
    }

    const now = new Date().toISOString();

    // Update lot
    const { data: updatedLot, error: lotError } = await supabase
      .from("lots")
      .update({ status, updated_at: now })
      .eq("id", req.params.id)
      .select()
      .single();

    if (lotError) {
      return res.status(500).json({ message: lotError.message });
    }

    // Cascade to all laundry entries in this lot
    const { error: laundryError } = await supabase
      .from("laundry")
      .update({ status, updated_at: now })
      .eq("lot_id", req.params.id);

    if (laundryError) {
      return res.status(500).json({ message: laundryError.message });
    }

    return res.json(mapLot(updatedLot));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not update lot status" });
  }
};

// ── helper ────────────────────────────────────────────────────────────────────
const mapLot = (l) => ({
  _id: l.id,
  id: l.id,
  hostel: l.hostel,
  wing: l.wing,
  floor: l.floor,
  lotDate: l.lot_date,
  status: l.status,
  createdAt: l.created_at,
  updatedAt: l.updated_at,
});
