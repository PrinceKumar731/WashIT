import { Router } from "express";
import {
  createOrGetLot,
  getAllLots,
  getLotById,
  updateLotStatus,
} from "../controllers/lotsController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/",          protect, authorize("admin"), createOrGetLot);
router.get("/",           protect, authorize("admin"), getAllLots);
router.get("/:id",        protect, authorize("admin"), getLotById);
router.patch("/:id/status", protect, authorize("admin"), updateLotStatus);

export default router;
