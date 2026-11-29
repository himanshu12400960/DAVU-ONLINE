const Visitor = require("../models/visitor/model");

// const generatePin = async () => {
//   // 📅 Get today's date (YYYYMMDD)
//   const now = new Date();
//   const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");

//   // ⏱️ Start & end of today
//   const start = new Date();
//   start.setHours(0, 0, 0, 0);

//   const end = new Date();
//   end.setHours(23, 59, 59, 999);

//   // 🔢 Count today's visitors
//   const count = await Visitor.countDocuments({
//     createdAt: { $gte: start, $lte: end }
//   });

//   const next = count + 1;

//   // 🧾 Format: 001, 002
//   const padded = String(next).padStart(3, "0");

//   // ✅ NO HYPHEN
//   return `${dateStr}${padded}`;
// };

const generatePin = async () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");

  // Find the highest pin used today (whether from new or updated visitors)
  const latestVisitor = await Visitor.findOne({
    pin: { $regex: `^${dateStr}` }
  }).sort({ pin: -1 });

  let next = 1;
  if (latestVisitor && latestVisitor.pin) {
    const lastNum = parseInt(latestVisitor.pin.slice(-3));
    if (!isNaN(lastNum)) {
      next = lastNum + 1;
    }
  }

  const padded = String(next).padStart(3, "0");
  return `${dateStr}${padded}`;
};


module.exports = generatePin;