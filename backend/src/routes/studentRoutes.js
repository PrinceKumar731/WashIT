import { Router } from "express";
import { getStudentByStudentId, getStudentDashboard } from "../controllers/studentController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/dashboard", protect, authorize("student"), getStudentDashboard);
router.get("/:studentId", protect, authorize("admin"), getStudentByStudentId);

export default router;
