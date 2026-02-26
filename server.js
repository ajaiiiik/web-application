// server.js

require("dotenv").config()
const express = require("express");
const session = require("express-session");
const path = require("path");
const connection = require("./config/db");
const authmiddleware = require("./MiddleWare/authmiddleware");
const redirectLogged = require("./MiddleWare/redirectLogged");
const adminAuthMiddleware = require("./MiddleWare/adminAuthMiddleware");

const app = express();

// DB CONNECT
connection();

// BODY PARSERS
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// SESSION
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

// DISABLE CACHE
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

//STATIC FILES
app.use(express.static(path.join(__dirname, "public")));

// USER PAGES
app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "Views", "signup.html"));
});

app.get("/login", redirectLogged, (req, res) => {
  res.sendFile(path.join(__dirname, "Views", "login.html"));
});

app.get("/home", authmiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, "Views", "home.html"));
});

// Admin login page
app.get("/admin", (req, res) => {
  if (req.session.admin) {
    return res.redirect("/admin/dashboard");
  }
  res.sendFile(path.join(__dirname, "Views", "admin.html"));
});

// Admin dashboard page(protected)
app.get("/admin/dashboard", adminAuthMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, "Views", "admin-dashboard.html"));
});

// API ROUTES
app.use("/api/users", require("./Routes/userRoutes"));
app.use("/api/admin", require("./Routes/AdminRoute"));

// TEST
app.get("/", (req, res) => {
  res.send("Server running");
});

//START SERVER
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
