import { Router } from "express";
import {
  createQuery,
  getAllQueries,
  getMyQueries,
  getQueriesByStudent,
  updateQueryStatus,
} from "../controllers/queryController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/",                  protect, authorize("student"), createQuery);
router.get("/me",                 protect, authorize("student"), getMyQueries);
router.get("/all",                protect, authorize("admin"),   getAllQueries);
router.get("/student/:studentId", protect, authorize("admin"),   getQueriesByStudent);
router.patch("/:id/status",       protect, authorize("admin"),   updateQueryStatus);

export default router;
