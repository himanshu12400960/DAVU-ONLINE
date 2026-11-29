const express = require("express");
const router = express.Router();
const { askUniversity } = require("../../apis/rag/controller");

router.post("/ask", askUniversity);

module.exports = router;