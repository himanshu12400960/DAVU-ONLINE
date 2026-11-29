const Faculty = require("../../models/faculty/model");
const bcrypt = require("bcryptjs");
const generateToken = require("../../utilities/token");

// 🟢 SIGNUP
exports.signup = async (req, res) => {
  try {
    const { name, designation, department, email, phone, password } = req.body;

    const exists = await Faculty.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Faculty already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const faculty = await Faculty.create({
      name,
      designation,
      department,
      email,
      phone,
      password: hashedPassword
    });

    const token = generateToken(faculty);

    res.json({
      message: "Signup successful",
      faculty,
      token
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔵 LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const faculty = await Faculty.findOne({ email });
    if (!faculty) {
      return res.status(400).json({ message: "Invalid email" });
    }

    const isMatch = await bcrypt.compare(password, faculty.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = generateToken(faculty);

    res.json({
      message: "Login successful",
      faculty,
      token
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🟡 GET ALL
exports.getAll = async (req, res) => {
  const data = await Faculty.find().select("-password");
  res.json(data);
};

// 🟣 GET ONE
exports.getOne = async (req, res) => {
  const data = await Faculty.findById(req.params.id).select("-password");
  res.json(data);
};

// 🟣 GET BY EMAIL
exports.getByDesignation = async (req, res) => {
  try {
    const { designation } = req.body;

    const faculty = await Faculty.findOne({ designation }).select("-password");

    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    res.json(faculty);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 🟠 UPDATE
exports.update = async (req, res) => {
  const updateData = req.body;

  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }

  const faculty = await Faculty.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true }
  ).select("-password");

  res.json(faculty);
};

// 🔴 DELETE
exports.delete = async (req, res) => {
  await Faculty.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted successfully" });
};