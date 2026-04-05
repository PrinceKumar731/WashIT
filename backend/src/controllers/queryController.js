import { Laundry } from "../models/Laundry.js";
import { Query } from "../models/Query.js";
import { User } from "../models/User.js";

export const createQuery = async (req, res) => {
  try {
    const { subject, description, laundryId } = req.body;

    if (!subject?.trim() || !description?.trim()) {
      return res.status(400).json({ message: "Subject and description are required" });
    }

    if (laundryId) {
      const laundry = await Laundry.findOne({
        _id: laundryId,
        studentId: req.user._id,
      });

      if (!laundry) {
        return res.status(404).json({ message: "Laundry entry not found for this student" });
      }
    }

    const query = await Query.create({
      studentId: req.user._id,
      laundryId: laundryId || null,
      subject: subject.trim(),
      description: description.trim(),
    });

    const populated = await query.populate("laundryId", "clothesDetails status submittedAt");
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not create query" });
  }
};

export const getMyQueries = async (req, res) => {
  try {
    const queries = await Query.find({ studentId: req.user._id })
      .populate("laundryId", "clothesDetails status submittedAt")
      .sort({ createdAt: -1 });

    return res.json(queries);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not fetch queries" });
  }
};

export const getQueriesByStudent = async (req, res) => {
  try {
    const student = await User.findOne({ studentId: req.params.studentId, role: "student" });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const queries = await Query.find({ studentId: student._id })
      .populate("laundryId", "clothesDetails status submittedAt")
      .sort({ createdAt: -1 });

    return res.json(queries);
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

    const query = await Query.findById(req.params.id).populate(
      "laundryId",
      "clothesDetails status submittedAt"
    );

    if (!query) {
      return res.status(404).json({ message: "Query not found" });
    }

    query.status = status;
    await query.save();

    return res.json(query);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Could not update query" });
  }
};
