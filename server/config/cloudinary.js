const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: "du9m4jgji",
  api_key: "891392891297234",
  api_secret: "dg1fOHKmwLYPXU1N-qticTZ9XG0"
});

module.exports = cloudinary;