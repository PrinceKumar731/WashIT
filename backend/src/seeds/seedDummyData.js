import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { connectDatabase } from "../config/db.js";
import { Laundry } from "../models/Laundry.js";
import { Query } from "../models/Query.js";
import { User } from "../models/User.js";

dotenv.config();

const adminSeed = [
  {
    name: "Aarav Mehta",
    email: "aarav.admin@washit.demo",
    password: "Admin@123",
    role: "admin",
  },
  {
    name: "Priya Nair",
    email: "priya.admin@washit.demo",
    password: "Admin@123",
    role: "admin",
  },
];

const studentSeed = [
  {
    name: "Rahul Sharma",
    email: "rahul.sharma@washit.demo",
    password: "Student@123",
    role: "student",
    studentId: "240221",
    admissionYear: 2024,
  },
  {
    name: "Ananya Verma",
    email: "ananya.verma@washit.demo",
    password: "Student@123",
    role: "student",
    studentId: "240222",
    admissionYear: 2024,
  },
  {
    name: "Karthik Reddy",
    email: "karthik.reddy@washit.demo",
    password: "Student@123",
    role: "student",
    studentId: "240223",
    admissionYear: 2024,
  },
  {
    name: "Sneha Iyer",
    email: "sneha.iyer@washit.demo",
    password: "Student@123",
    role: "student",
    studentId: "250101",
    admissionYear: 2025,
  },
];

const laundrySeedByStudentId = {
  "240221": [
    {
      clothesDetails: "2 shirts, 1 jeans, 1 bedsheet",
      count: 4,
      status: "Collected",
      submittedAt: "2026-03-18T10:00:00.000Z",
      deliveryDate: "2026-03-24T00:00:00.000Z",
    },
    {
      clothesDetails: "3 t-shirts, 2 trousers",
      count: 5,
      status: "Washing",
      submittedAt: "2026-03-16T09:30:00.000Z",
      deliveryDate: "2026-03-22T00:00:00.000Z",
    },
  ],
  "240222": [
    {
      clothesDetails: "2 kurtas, 2 leggings, 1 dupatta",
      count: 5,
      status: "Ready",
      submittedAt: "2026-03-15T11:15:00.000Z",
      deliveryDate: "2026-03-20T00:00:00.000Z",
    },
    {
      clothesDetails: "1 hoodie, 2 track pants",
      count: 3,
      status: "Delivered",
      submittedAt: "2026-03-10T08:45:00.000Z",
      deliveryDate: "2026-03-14T00:00:00.000Z",
    },
  ],
  "240223": [
    {
      clothesDetails: "4 formal shirts, 2 trousers",
      count: 6,
      status: "Washing",
      submittedAt: "2026-03-19T07:50:00.000Z",
      deliveryDate: "2026-03-25T00:00:00.000Z",
    },
    {
      clothesDetails: "2 t-shirts, 1 shorts, 1 towel",
      count: 4,
      status: "Collected",
      submittedAt: "2026-03-21T13:00:00.000Z",
      deliveryDate: "2026-03-27T00:00:00.000Z",
    },
  ],
  "250101": [
    {
      clothesDetails: "3 salwar suits, 1 shawl",
      count: 4,
      status: "Ready",
      submittedAt: "2026-03-17T12:20:00.000Z",
      deliveryDate: "2026-03-23T00:00:00.000Z",
    },
    {
      clothesDetails: "2 tops, 2 jeans",
      count: 4,
      status: "Delivered",
      submittedAt: "2026-03-08T15:40:00.000Z",
      deliveryDate: "2026-03-13T00:00:00.000Z",
    },
  ],
};

const querySeedByStudentId = {
  "240222": [
    {
      subject: "Missing white dupatta from ready batch",
      description:
        "My latest ready batch shows 2 kurtas, 2 leggings, and 1 dupatta, but the dupatta was not returned at pickup.",
      status: "Reviewing",
      laundryIndex: 0,
    },
  ],
  "240223": [
    {
      subject: "One formal shirt count mismatch",
      description:
        "I submitted 4 formal shirts in the washing batch, but only 3 were visible during the last update.",
      status: "Open",
      laundryIndex: 0,
    },
  ],
  "250101": [
    {
      subject: "Need recheck for shawl",
      description:
        "The shawl from my salwar suit batch looks missing from the ready items shown in the dashboard.",
      status: "Resolved",
      laundryIndex: 0,
    },
  ],
};

const hashPassword = async (password) => bcrypt.hash(password, 10);

const upsertUsers = async (users) => {
  const savedUsers = [];

  for (const user of users) {
    const hashedPassword = await hashPassword(user.password);

    const savedUser = await User.findOneAndUpdate(
      { email: user.email },
      {
        $set: {
          name: user.name,
          email: user.email,
          password: hashedPassword,
          role: user.role,
          studentId: user.studentId,
          admissionYear: user.admissionYear,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    savedUsers.push(savedUser);
  }

  return savedUsers;
};

const seedLaundry = async (students) => {
  const studentIds = students.map((student) => student._id);
  await Laundry.deleteMany({ studentId: { $in: studentIds } });

  const laundryDocs = students.flatMap((student) =>
    (laundrySeedByStudentId[student.studentId] || []).map((entry) => ({
      studentId: student._id,
      clothesDetails: entry.clothesDetails,
      count: entry.count,
      status: entry.status,
      submittedAt: new Date(entry.submittedAt),
      deliveryDate: new Date(entry.deliveryDate),
    }))
  );

  if (laundryDocs.length) {
    await Laundry.insertMany(laundryDocs);
  }
};

const seedQueries = async (students) => {
  const studentIds = students.map((student) => student._id);
  await Query.deleteMany({ studentId: { $in: studentIds } });

  for (const student of students) {
    const laundryEntries = await Laundry.find({ studentId: student._id }).sort({ submittedAt: -1 });
    const queryEntries = querySeedByStudentId[student.studentId] || [];

    for (const entry of queryEntries) {
      await Query.create({
        studentId: student._id,
        laundryId: laundryEntries[entry.laundryIndex]?._id || null,
        subject: entry.subject,
        description: entry.description,
        status: entry.status,
      });
    }
  }
};

const seedDummyData = async () => {
  try {
    await connectDatabase();

    const admins = await upsertUsers(adminSeed);
    const students = await upsertUsers(studentSeed);
    await seedLaundry(students);
    await seedQueries(students);

    console.log("Dummy admins:");
    admins.forEach((admin) => {
      console.log(`- ${admin.name} | ${admin.email} | password: Admin@123`);
    });

    console.log("Dummy students:");
    students.forEach((student) => {
      console.log(
        `- ${student.name} | ${student.email} | studentId: ${student.studentId} | password: Student@123`
      );
    });

    console.log("Dummy laundry and query data seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed dummy data", error);
    process.exit(1);
  }
};

seedDummyData();
