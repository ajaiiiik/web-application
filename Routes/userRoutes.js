const express = require("express");
const router = express.Router();
const userController = require("../Controllers/userControllers");

const authmiddleware = require("../MiddleWare/authmiddleware"); // Updated middleware
const redirectLogged = require("../MiddleWare/redirectLogged");

// ------------------ LOGIN PAGE ------------------
router.get("/login", redirectLogged, (req, res) => {
  res.sendFile(__dirname + "/../Views/login.html");
});

// ------------------ LOGIN ACTION ------------------
router.post("/login", userController.login);

// ------------------ SIGNUP ACTION ------------------
router.post("/signup", userController.signup);

// ------------------ GET LOGGED-IN USER INFO ------------------
router.get("/me", authmiddleware, (req, res) => {
  res.json({ email: req.session.user.email });
});
router.put("/edit/:id", userController.updateUser);
router.post("/block/:id", userController.setBlockStatus)

// ------------------ HOME PAGE (PROTECTED) ------------------
router.get("/home", authmiddleware, (req, res) => {
  res.sendFile(__dirname + "/../Views/home.html");
});

// ------------------ LOGOUT ------------------
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true }); // For frontend fetch
  });
});

module.exports = router;
