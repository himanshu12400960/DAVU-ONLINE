const express = require("express");
const router = express.Router();
const visitorController = require("../../apis/visitor/controller")
const upload = require("../../middleware/upload/middleware");

// CREATE (with photo upload)
router.post(
  "/register",
  upload.single("photo"),
  visitorController.registerVisitor
);

router.get("/", visitorController.getAllVisitors);

router.get("/active", visitorController.getActiveVisitors);

router.get("/pin/:pin", visitorController.getVisitorByPin);

router.get("/:id", visitorController.getVisitorById);

// Update Status by PIN
router.patch("/status/:pin", visitorController.updateStatusByPin);

router.put(
  "/:id",
  upload.single("photo"),
  visitorController.updateVisitor
);

router.patch("/path/:pin", visitorController.addNextLocation);

// DELETE
router.delete("/:id", visitorController.deleteVisitor);

module.exports = router;
