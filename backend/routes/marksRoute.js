
const express = require("express");
const router = express.Router();

const {
    addMarks,
    getAllMarks,
    getStudentMarks,
    getMyMarks,
    updateMarks,
    deleteMarks,
} = require("../controllers/marksController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Student: View only own marks
router.get("/my", protect, authorize("student"), getMyMarks);

// Admin: Add marks
router.post("/", protect, authorize("admin"), addMarks);

// Admin: Get all marks
router.get("/", protect, authorize("admin"), getAllMarks);

// Admin: Get marks of a particular student
router.get(
    "/student/:studentId",
    protect,
    authorize("admin"),
    getStudentMarks
);

// Admin: Update marks
router.put("/:id", protect, authorize("admin"), updateMarks);

// Admin: Delete marks
router.delete("/:id", protect, authorize("admin"), deleteMarks);

module.exports = router;
