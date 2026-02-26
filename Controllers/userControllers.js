// controllers/userController.js

const User = require("../models/user");
const bcrypt = require("bcrypt");

// ---------------- SIGNUP ----------------
exports.signup = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Validation
    if (!email) return res.json({ success: false, field: "email", message: "Email is required" });
    if (!password) return res.json({ success: false, field: "password", message: "Password is required" });

    if (password.length < 8)
      return res.json({ success: false, field: "password", message: "Password must be at least 8 characters" });

    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    if (!strongPassword.test(password))
      return res.json({ success: false, field: "password", message: "Password must include uppercase, lowercase, number, and special character" });

    // Check duplicate email
    const existing = await User.findOne({ email });
    if (existing) return res.json({ success: false, field: "email", message: "Email already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const user = new User({ name, email, password: hashedPassword, phone });
    await user.save();

    res.json({ success: true });
  } catch (err) {
    console.error("SIGNUP ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ---------------- LOGIN ----------------
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email) return res.json({ success: false, field: "email", message: "Email is required" });
    if (!password) return res.json({ success: false, field: "password", message: "Password is required" });

    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, field: "password", message: "Invalid email or password" });

    // ✅ Check the correct field
    if (user.blocked) {
      return res.json({ success: false, field: "email", message: "Your account is blocked" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, field: "password", message: "Invalid email or password" });

    req.session.user = { id: user._id, email: user.email };
    res.json({ success: true, redirect: "/home" });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone } = req.body;
    const mongoose = require("mongoose");
    const { ObjectId } = mongoose.Types;

    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return res.json({ success: false, field: "id", message: "Invalid user ID" });
    }

    // Check if email already exists for another user
    const existing = await User.findOne({ email, _id: { $ne: ObjectId(id) } });
    if (existing) {
      return res.json({ success: false, field: "email", message: "Email already exists" });
    }

    // Update user
    const user = await User.findByIdAndUpdate(id, { name, email, phone }, { new: true });
    if (!user) {
      return res.json({ success: false, field: "id", message: "User not found" });
    }

    res.json({ success: true, user });

  } catch (err) {
    console.error("UPDATE USER ERROR:", err);
    // fallback server error
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ---------------- BLOCK / UNBLOCK USER ----------------
exports.setBlockStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { block } = req.body; // true or false

    if (!id) return res.status(400).json({ success: false, message: "User ID missing" });

    await User.findByIdAndUpdate(id, { isBlocked: !!block }); // convert block to boolean
    res.json({ success: true });
  } catch (err) {
    console.error("BLOCK/UNBLOCK ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};