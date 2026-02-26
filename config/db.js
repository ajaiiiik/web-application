const mongoose = require("mongoose");

const connection = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/useradmin");
        console.log("MongoDB connected");
    } catch (error) {
        console.log("DB connection failed");
    }
};

module.exports = connection;
