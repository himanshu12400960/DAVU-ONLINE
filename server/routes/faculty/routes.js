const express = require("express");
const router = express.Router();
const facultyController = require("../../apis/faculty/controller");
const auth = require("../../middleware/auth/middleware");

// Auth
router.post("/signup", facultyController.signup);
router.post("/login", facultyController.login);

// CRUD
router.get("/", auth, facultyController.getAll);
router.get("/:id", auth, facultyController.getOne);
router.get("/designation/:designation", facultyController.getByDesignation);
// router.put("/:id", auth, facultyController.update);
// router.delete("/:id", auth, facultyController.delete);

module.exports = router;