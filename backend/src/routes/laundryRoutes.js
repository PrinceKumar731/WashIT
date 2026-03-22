import { Router } from "express";
import {
  addLaundryEntry,
  getLaundryByStudent,
  updateLaundryStatus,
} from "../controllers/laundryController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", protect, authorize("admin"), addLaundryEntry);
router.patch("/:id/status", protect, authorize("admin"), updateLaundryStatus);
router.get("/student/:studentId", protect, getLaundryByStudent);

export default router;
