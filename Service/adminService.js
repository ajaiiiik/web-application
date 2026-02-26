const Admin = require("../models/admin");
const User = require("../models/user");

// findadmin
exports.findAdmin = async (email, password) => {
    const admin = await Admin.findOne({ email, password });
    return admin;
};

//get all users
exports.getAllUsers = async () => {
    const users = await User.find();
    return users;
};
