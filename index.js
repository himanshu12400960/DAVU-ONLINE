require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const visitorRoutes = require("./server/routes/visitor/routes");

const app = express();

// Adds headers: Access-Control-Allow-Origin: *
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("DAVU Online Backend API is running!");
});

app.use("/uploads", express.static("server/public/uploads"));

app.use("/api/visitors", visitorRoutes);

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/DAV";
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.error("MongoDB Connection Error:", err));

const ragRoutes = require("./server/routes/rag/routes");

app.use("/api/rag", ragRoutes);

const facultyRoutes = require("./server/routes/faculty/routes");

app.use("/api/faculty", facultyRoutes);

const startAutoExpire = require("./server/utilities/autoExpire");

startAutoExpire();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

console.log("API KEY:", process.env.GEMINI_API_KEY ? "Loaded" : "Not Set");