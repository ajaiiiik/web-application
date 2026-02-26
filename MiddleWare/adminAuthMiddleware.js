// MiddleWare/adminAuthMiddleware.js
const adminAuthMiddleware = (req, res, next) => {
  if (!req.session.admin) {
    // Admin not logged in → redirect to login page
    return res.redirect("/admin");
  }
  // Admin is logged in → continue
  next();
};

module.exports = adminAuthMiddleware;
