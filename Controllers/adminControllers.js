const User = require("../models/user");
const Admin = require("../models/admin");

// ------------------ ADMIN LOGIN ------------------
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email)
    return res.json({ success: false, field: "email", message: "Email is required" });

  if (!password)
    return res.json({ success: false, field: "password", message: "Password is required" });

  const admin = await Admin.findOne({ email, password });
  if (!admin)
    return res.json({ success: false, field: "password", message: "Invalid admin credentials" });

  req.session.admin = { id: admin._id, email: admin.email };
  res.json({ success: true, redirect: "/admin/dashboard" });
};

// ------------------ VIEW USERS WITH SEARCH ------------------
exports.viewUsers = async (req, res) => {
  if (!req.session.admin) return res.status(401).json([]);

  const searchQuery = req.query.search || ""; // Get search term from query
  const regex = new RegExp(searchQuery, "i"); // Case-insensitive search

  const users = await User.find({ email: { $regex: regex } }, "-password");
  res.json(users);
};

// ------------------ EDIT USER ------------------
exports.editUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    // Check if another user already has this email
    const existing = await User.findOne({ email, _id: { $ne: id } });
    if (existing) {
      return res.json({ success: false, field: "email", message: "Email already exists" });
    }

    await User.findByIdAndUpdate(id, { email });
    res.json({ success: true, message: "User updated successfully" });

  } catch (err) {
    console.error("EDIT USER ERROR:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ------------------ BLOCK / UNBLOCK USER ------------------
exports.blockUser = async (req, res) => {
  const blockedStatus = req.body.blocked;
  await User.findByIdAndUpdate(req.params.id, { blocked: blockedStatus });
  res.json({ message: blockedStatus ? "User blocked" : "User unblocked" });
};
