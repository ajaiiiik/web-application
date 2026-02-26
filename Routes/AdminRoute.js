const express = require("express");
const router = express.Router();
const adminController = require("../Controllers/adminControllers");
const adminAuthMiddleware = require("../MiddleWare/adminAuthMiddleware");

// ------------------ ADMIN LOGIN ------------------
router.post("/login", adminController.login);

// ------------------ PROTECTED ROUTES ------------------
// Protect all routes except /login
router.use((req, res, next) => {
  if (req.path !== "/login") return adminAuthMiddleware(req, res, next);
  next();
});

// ------------------ VIEW USERS (with optional search) ------------------
router.get("/users", adminController.viewUsers);

// ------------------ EDIT USER ------------------
router.put("/users/:id", adminController.editUser);

// ------------------ BLOCK / UNBLOCK USER ------------------
router.put("/users/:id/block", adminController.blockUser);

router.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).send("Error logging out");
    res.redirect("/admin"); // redirect to login page
  });
});


module.exports = router;
