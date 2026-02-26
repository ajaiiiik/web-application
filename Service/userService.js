// userService.js
const User = require("../models/user");

// Create a new user
exports.createUser = async (email, password) => {
    const user = new User({ email, password });
    await user.save();
    return user;
};

// Find user by email and password
exports.findUser = async (email, password) => {
    const user = await User.findOne({ email, password });
    return user;
};
