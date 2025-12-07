import User from "../models/User.js";
import bcrypt from "bcryptjs";

// Get all admins
export const getAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" }).select("-password");
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add new admin
export const addAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Admin already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await User.create({ name, email, password: hashedPassword, role: "admin" });

    res.status(201).json({ message: "Admin added", admin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update admin
export const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    const updateData = { name, email };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedAdmin = await User.findByIdAndUpdate(id, updateData, { new: true });
    res.json({ message: "Admin updated", updatedAdmin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
