import express from "express";
import { protect, isAdmin } from "../middlewares/authMiddleware.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const router = express.Router();

// 📌 Get all admins
router.get("/", protect, isAdmin, async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" }).select("-password");
    res.json(admins);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// 📌 Add new admin
router.post("/", protect, isAdmin, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ msg: "All fields are required" });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "Admin already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const newAdmin = await User.create({
      name,
      email,
      password: hashed,
      role: "admin",
    });

    res.status(201).json({ msg: "Admin added successfully", newAdmin });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// 📌 Edit admin
router.put("/:id", protect, isAdmin, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const updateData = { name, email };
    if (password) updateData.password = await bcrypt.hash(password, 10);

    const updated = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    }).select("-password");

    if (!updated) return res.status(404).json({ msg: "Admin not found" });

    res.json({ msg: "Admin updated successfully", updated });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

export default router;
