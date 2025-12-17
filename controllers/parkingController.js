import { db } from "../config/db.js";

// ============================ 
// VEHICLE ENTRY (Manager Only)
// ============================
export const recordEntry = (req, res) => {
  const { plateNumber, vehicleType, userId } = req.body;

  if (!plateNumber || !vehicleType || !userId) {
    return res.status(400).json({ message: "All fields required" });
  }

  const entryTime = new Date();

  const sqlCheck = "SELECT vehicleId FROM vehicles WHERE plateNumber=?";
  db.query(sqlCheck, [plateNumber], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error: " + err.message });

    let vehicleId;

    if (result.length > 0) {
      vehicleId = result[0].vehicleId;
      const sqlUpdate = "UPDATE vehicles SET vehicleType=?, userId=? WHERE vehicleId=?";
      db.query(sqlUpdate, [vehicleType, userId, vehicleId], (err2) => {
        if (err2) return res.status(500).json({ message: "Database error: " + err2.message });
        insertParkingRecord(vehicleId);
      });
    } else {
      const sqlInsert = "INSERT INTO vehicles (plateNumber, vehicleType, userId) VALUES (?, ?, ?)";
      db.query(sqlInsert, [plateNumber, vehicleType, userId], (err3, result3) => {
        if (err3) return res.status(500).json({ message: "Database error: " + err3.message });
        vehicleId = result3.insertId;
        insertParkingRecord(vehicleId);
      });
    }

    function insertParkingRecord(vehicleId) {
      const sqlRecord = `
        INSERT INTO parkingRecords (vehicleId, entryTime, recordedBy) 
        VALUES (?, ?, ?)
      `;
      db.query(sqlRecord, [vehicleId, entryTime, req.user.userId], (err4) => {
        if (err4) return res.status(500).json({ message: "Database error: " + err4.message });

        res.json({
          message: "Vehicle entry recorded successfully",
          vehicleId,
          entryTime
        });
      });
    }
  });
};

// ============================ 
// VEHICLE EXIT (Manager Only)
// ============================
export const recordExit = (req, res) => {
  const { vehicleId } = req.body;

  if (!vehicleId) {
    return res.status(400).json({ message: "vehicleId is required" });
  }

  const sqlGetRecord = `
    SELECT * FROM parkingRecords 
    WHERE vehicleId=? AND exitTime IS NULL 
    ORDER BY entryTime DESC LIMIT 1
  `;

  db.query(sqlGetRecord, [vehicleId], (err, records) => {
    if (err) return res.status(500).json({ message: "Database error: " + err.message });

    if (records.length === 0) {
      return res.status(404).json({ message: "No active parking record found for this vehicle" });
    }

    const record = records[0];
    const exitTime = new Date();
    const durationMs = exitTime - new Date(record.entryTime);
    const totalHours = Math.ceil(durationMs / (1000 * 60 * 60));
    const totalAmount = totalHours <= 1 ? 1500 : 1500 + (totalHours - 1) * 1000;

    const sqlUpdate = `
      UPDATE parkingRecords 
      SET exitTime=?, totalHours=?, totalAmount=? 
      WHERE recordId=?
    `;
    db.query(sqlUpdate, [exitTime, totalHours, totalAmount, record.recordId], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error: " + err2.message });

      res.json({
        message: "Vehicle exit recorded successfully",
        vehicleId,
        entryTime: record.entryTime,
        exitTime,
        totalHours,
        totalAmount
      });
    });
  });
};

// ============================
// GET PARKING RECORDS FOR DRIVER
// ============================
export const getDriverRecords = (req, res) => {
  const userId = req.user.userId;

  const sql = `
    SELECT pr.recordId, v.plateNumber, v.vehicleType, pr.entryTime, pr.exitTime, pr.totalHours, pr.totalAmount
    FROM parkingRecords pr
    JOIN vehicles v ON pr.vehicleId = v.vehicleId
    WHERE v.userId=?
    ORDER BY pr.entryTime DESC
  `;

  db.query(sql, [userId], (err, records) => {
    if (err) return res.status(500).json({ message: "Database error: " + err.message });

    res.json({ records });
  });
};


