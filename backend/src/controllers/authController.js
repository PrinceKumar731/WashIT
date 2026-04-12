import bcrypt from "bcryptjs";
import { supabase } from "../config/supabase.js";
import { generateToken } from "../utils/generateToken.js";

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  studentId: user.student_id,
  admissionYear: user.admission_year,
  hostel: user.hostel,
  wing: user.wing,
  roomNo: user.room_no,
  floor: user.floor,
});

export const signup = async (req, res) => {
  try {
    const {
      name, email, password, role = "student",
      studentId, admissionYear,
      hostel, wing, roomNo,
    } = req.body;

    const normalizedRole   = role === "admin" ? "admin" : "student";
    const trimmedName      = name?.trim();
    const normalizedEmail  = email?.toLowerCase().trim();
    const trimmedStudentId = studentId?.trim();
    const trimmedRoomNo    = roomNo?.trim();

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    if (normalizedRole === "student") {
      if (!trimmedStudentId)  return res.status(400).json({ message: "Student ID is required" });
      if (!admissionYear)     return res.status(400).json({ message: "Admission year is required" });
      if (!hostel)            return res.status(400).json({ message: "Hostel is required" });
      if (!wing)              return res.status(400).json({ message: "Wing is required" });
      if (!trimmedRoomNo)     return res.status(400).json({ message: "Room number is required" });
    }

    const numericAdmissionYear = Number(admissionYear);
    if (
      normalizedRole === "student" &&
      (!Number.isInteger(numericAdmissionYear) ||
        numericAdmissionYear < 2000 ||
        numericAdmissionYear > new Date().getFullYear())
    ) {
      return res.status(400).json({ message: "Admission year is invalid" });
    }

    // Derive floor from first digit of room number
    const floor = normalizedRole === "student" ? parseInt(trimmedRoomNo[0], 10) : null;
    if (normalizedRole === "student" && (isNaN(floor) || floor < 0 || floor > 3)) {
      return res.status(400).json({ message: "Room number must start with floor digit (0–3)" });
    }

    const { data: existing } = await supabase
      .from("users").select("id").eq("email", normalizedEmail).single();
    if (existing) {
      return res.status(409).json({ message: "Email already exists" });
    }

    if (normalizedRole === "student") {
      const { data: existingId } = await supabase
        .from("users").select("id").eq("student_id", trimmedStudentId).single();
      if (existingId) {
        return res.status(409).json({ message: "Student ID already registered" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data: user, error } = await supabase
      .from("users")
      .insert({
        name: trimmedName,
        email: normalizedEmail,
        password: hashedPassword,
        role: normalizedRole,
        student_id:     normalizedRole === "student" ? trimmedStudentId : null,
        admission_year: normalizedRole === "student" ? numericAdmissionYear : null,
        hostel:         normalizedRole === "student" ? hostel : null,
        wing:           normalizedRole === "student" ? wing : null,
        room_no:        normalizedRole === "student" ? trimmedRoomNo : null,
        floor:          normalizedRole === "student" ? floor : null,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ message: error.message || "Signup failed" });
    }

    const token = generateToken(user);

    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Signup failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data: user } = await supabase
      .from("users")
      .select("*")
      .eq("email", email?.toLowerCase().trim())
      .single();

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    return res.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Login failed" });
  }
};

export const getProfile = async (req, res) => {
  return res.json({ user: req.user });
};
