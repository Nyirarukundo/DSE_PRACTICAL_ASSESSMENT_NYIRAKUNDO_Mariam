import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import parkingRoutes from "./routes/parkingRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/parking", parkingRoutes);
app.use("/api/driver", driverRoutes);

// Test DB connection
app.get("/test-db", (req, res) => {
  import("./config/db.js").then(({ db }) => {
    db.query("SELECT 1", (err) => {
      if (err) return res.status(500).json({ message: "DB NOT connected" });
      res.json({ message: "DB connected successfully" });
    });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

