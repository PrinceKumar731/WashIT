import { Laundry } from "../models/Laundry.js";
import { User } from "../models/User.js";

const allowedStatuses = ["Pending", "Washing", "Ready", "Collected"];
const statusFlow = {
  Pending: "Washing",
  Washing: "Ready",
  Ready: "Collected",
  Collected: null,
};

export const addLaundryEntry = async (req, res) => {
  try {
    const { studentId, clothesDetails, count, submittedAt, status = "Pending", deliveryDate } = req.body;

    if (!studentId || !clothesDetails?.trim() || !count || !deliveryDate) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (Number(count) < 1) {
      return res.status(400).json({ message: "Count must be at least 1" });
    }

    const student = await User.findOne({ studentId, role: "student" });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const laundry = await Laundry.create({
      studentId: student._id,
      clothesDetails: clothesDetails.trim(),
      count: Number(count),
      status,
      submittedAt: submittedAt || new Date(),
      deliveryDate,
    });

    const populatedLaundry = await laundry.populate("studentId", "name email studentId");
    return res.status(201).json(populatedLaundry);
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

    const laundry = await Laundry.findById(req.params.id).populate("studentId", "name email studentId");
    if (!laundry) {
      return res.status(404).json({ message: "Laundry entry not found" });
    }

    const nextAllowedStatus = statusFlow[laundry.status];

    if (nextAllowedStatus !== status) {
      return res.status(400).json({
        message: nextAllowedStatus
          ? `Status can only move from ${laundry.status} to ${nextAllowedStatus}`
          : "Collected items cannot be updated further",
      });
    }

    laundry.status = status;
    await laundry.save();

    return res.json(laundry);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not update status" });
  }
};

export const getLaundryByStudent = async (req, res) => {
  try {
    const student = await User.findOne({ studentId: req.params.studentId, role: "student" });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (req.user.role === "student" && req.user.studentId !== req.params.studentId) {
      return res.status(403).json({ message: "Access denied" });
    }

    const laundry = await Laundry.find({ studentId: student._id }).sort({ submittedAt: -1 });
    return res.json(laundry);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch laundry" });
  }
};
