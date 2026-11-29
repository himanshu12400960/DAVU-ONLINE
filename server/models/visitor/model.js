const mongoose = require("mongoose");

const visitorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: String,
  address: String,
  contact: { type: String, required: true },
  purpose: String,
  remarks: String,
  photo: String,
  description: String,

  // 👨‍👩‍👧‍👦 NEW FIELD
  members: { type: Number, default: 1 },

  // 🔁 VISIT COUNT
  count: { type: Number, default: 1 },

  status: {
    type: String,
    enum: ["ACTIVE", "COMPLETED", "EXPIRED"],
    default: "ACTIVE"
  },

  path: {
    type: [String],
    default: ["Reception"]
  },

  vehicleNumber: {
    type: String,
    trim: true,
    uppercase: true
  },

  visits: {
    type: [
      {
        pin: String,
        date: { type: Date, default: Date.now },
        purpose: String
      }
    ],
    default: [] // 🔥 IMPORTANT
  },

  pin: { type: String, unique: true },

  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }

});

module.exports = mongoose.model("Visitor", visitorSchema);