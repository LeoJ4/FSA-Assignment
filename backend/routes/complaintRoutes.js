const express = require("express");
const router = express.Router();

const {
  createComplaint,
  improveDescription,
  getMyComplaints,
  getAllComplaints,
  getSingleComplaint,
  updateComplaintStatus,
  deleteComplaint,
  updateMyComplaint,
deleteMyComplaint,
} = require("../controllers/complaintController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/", protect, createComplaint);
router.post("/improve-description", protect, improveDescription);

router.get("/my", protect, getMyComplaints);
router.get("/", protect, adminOnly, getAllComplaints);
router.get("/:id", protect, getSingleComplaint);

router.put("/:id/status", protect, adminOnly, updateComplaintStatus);
router.put("/my/:id", protect, updateMyComplaint);
router.delete("/my/:id", protect, deleteMyComplaint);
router.delete("/:id", protect, adminOnly, deleteComplaint);

module.exports = router;