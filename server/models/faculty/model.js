const mongoose = require("mongoose");

const facultySchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: String,
  department: String,
  email: { type: String, unique: true },
  phone: String,
  password: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Faculty", facultySchema);