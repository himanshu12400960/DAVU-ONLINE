const Visitor = require("../models/visitor/model");

const startAutoExpire = () => {
  setInterval(async () => {
    try {
      const now = new Date();

      const expiryTime = new Date();
      expiryTime.setHours(16, 30, 0, 0);

      if (now >= expiryTime) {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const result = await Visitor.updateMany(
          {
            status: "ACTIVE",
            createdAt: { $gte: startOfDay }
          },
          {
            status: "EXPIRED"
          }
        );

        if (result.modifiedCount > 0) {
          console.log(`Expired ${result.modifiedCount} visitors at 4:30 PM`);
        }
      }

    } catch (err) {
      console.error("Auto-expire error:", err.message);
    }
  }, 60 * 1000);
};

module.exports = startAutoExpire;