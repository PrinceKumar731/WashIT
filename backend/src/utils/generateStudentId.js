import { User } from "../models/User.js";

export const generateStudentId = async (admissionYear) => {
  const yearSuffix = String(admissionYear).slice(-2);
  const prefix = `${yearSuffix}`;
  const start = `${prefix}0000`;
  const end = `${prefix}9999`;

  const latestStudent = await User.findOne({
    role: "student",
    studentId: {
      $gte: start,
      $lte: end,
    },
  })
    .sort({ studentId: -1 })
    .lean();

  const nextSequence = latestStudent
    ? Number(latestStudent.studentId.slice(2)) + 1
    : 1;

  return `${prefix}${String(nextSequence).padStart(4, "0")}`;
};
