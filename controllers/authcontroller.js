import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../config/db.js";

export const register = (req, res) => {
  const { fullname, phone, password, role } = req.body;

  if (!fullname || !phone || !password || !role) {
    return res.status(400).json({ message: "All fields required" });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  const sql = `
    INSERT INTO users (fullname, phone, password, role)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [fullname, phone, hashedPassword, role], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "User registered successfully" });
  });
};

export const login = (req, res) => {
  const { phone, password } = req.body;

  const sql = "SELECT * FROM users WHERE phone=?";
  db.query(sql, [phone], (err, result) => {
    if (err || result.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = result[0];
    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { userId: user.userId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: user.role
    });
  });
};

