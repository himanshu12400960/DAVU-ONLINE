const jwt = require("jsonwebtoken");

const generateToken = (faculty) => {
  return jwt.sign(
    { id: faculty._id, email: faculty.email },
    "SECRET_KEY",
    { expiresIn: "7d" }
  );
};

module.exports = generateToken;