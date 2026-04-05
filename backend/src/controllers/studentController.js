import { Laundry } from "../models/Laundry.js";
import { Query } from "../models/Query.js";
import { User } from "../models/User.js";

export const getStudentByStudentId = async (req, res) => {
  try {
    const student = await User.findOne({
      studentId: req.params.studentId,
      role: "student",
    }).select("-password");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const laundry = await Laundry.find({ studentId: student._id }).sort({ submittedAt: -1 });
    const queries = await Query.find({ studentId: student._id })
      .populate("laundryId", "clothesDetails status submittedAt")
      .sort({ createdAt: -1 });

    return res.json({ student, laundry, queries });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch student" });
  }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const laundry = await Laundry.find({ studentId: req.user._id }).sort({ submittedAt: -1 });
    const queries = await Query.find({ studentId: req.user._id })
      .populate("laundryId", "clothesDetails status submittedAt")
      .sort({ createdAt: -1 });

    return res.json({
      student: req.user,
      laundry,
      queries,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch dashboard" });
  }
};
