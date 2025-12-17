import express from "express";
import { getDriverRecords } from "../controllers/parkingController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Driver can get their parking records
router.get("/my-records", verifyToken, authorizeRoles("driver"), getDriverRecords);

export default router;

