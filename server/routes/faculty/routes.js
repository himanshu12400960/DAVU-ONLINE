const express = require("express");
const router = express.Router();
const facultyController = require("../../apis/faculty/controller");
const auth = require("../../middleware/auth/middleware");

// Auth
router.post("/signup", facultyController.signup);
router.post("/login", facultyController.login);

// CRUD
router.get("/", facultyController.getAll);
router.get("/:id", facultyController.getOne);
router.get("/designation/:designation", facultyController.getByDesignation);
router.put("/:id", facultyController.update);
router.delete("/:id", facultyController.delete);

module.exports = router;