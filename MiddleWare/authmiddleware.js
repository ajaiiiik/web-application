// MiddleWare/authmiddleware.js
const User = require("../models/user");

const authmiddleware = async (req, res, next) => {
  try {
    // 1️⃣ Check if session exists
    if (!req.session.user) {
      return res.redirect("/login"); // Not logged in
    }

    // 2️⃣ Fetch user from DB
    const user = await User.findById(req.session.user.id);
    if (!user) {
      // User deleted → destroy session
      req.session.destroy(() => {});
      return res.redirect("/login");
    }

    // 3️⃣ Check if user is blocked
    if (user.blocked) {
      req.session.destroy(() => {});
      return res.redirect("/login"); // Blocked user
    }

    // 4️⃣ User is valid → continue
    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    res.status(500).send("Server error");
  }
};

module.exports = authmiddleware;
