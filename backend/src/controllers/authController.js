import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { generateStudentId } from "../utils/generateStudentId.js";
import { generateToken } from "../utils/generateToken.js";

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  studentId: user.studentId,
  admissionYear: user.admissionYear,
});

export const signup = async (req, res) => {
  try {
    const { name, email, password, role = "student", admissionYear } = req.body;
    const normalizedRole = role === "admin" ? "admin" : "student";
    const trimmedName = name?.trim();
    const normalizedEmail = email?.toLowerCase().trim();

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    if (normalizedRole === "student" && !admissionYear) {
      return res.status(400).json({ message: "Admission year is required for students" });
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

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    let studentId;

    if (normalizedRole === "student") {
      studentId = await generateStudentId(numericAdmissionYear);
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: normalizedRole,
      studentId,
      admissionYear: normalizedRole === "student" ? numericAdmissionYear : undefined,
    });

    const token = generateToken(user);

    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Signup failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    return res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Login failed" });
  }
};

export const getProfile = async (req, res) => {
  return res.json({ user: req.user });
};
