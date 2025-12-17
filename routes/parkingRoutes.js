import express from "express";  
import { recordEntry, recordExit } from "../controllers/parkingController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only parkingManager can record vehicle entry
router.post("/entry", verifyToken, authorizeRoles("parkingManager"), recordEntry);

// Only parkingManager can record vehicle exit
router.post("/exit", verifyToken, authorizeRoles("parkingManager"), recordExit);

export default router;


