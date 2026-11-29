const mongoose = require("mongoose");

const feedSchema = new mongoose.Schema({
  intent: String,
  category: String,
  question_variants: [String],
  answers: [String],
  keywords: [String],
  url: String
}, {
  collection: "feed_data"
});

module.exports = mongoose.model("Feed", feedSchema);