
const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");

const {
    addAttendance,
    getAllAttendance,
    getAttendanceById,
    getStudentAttendance,
    updateAttendance,
    deleteAttendance,
} = require("../controllers/attendanceController");

// Student: apni attendance dekhe
router.get("/my", protect, authorize("student"), getStudentAttendance);

// Admin: attendance manage kare
router.post("/", protect, authorize("admin"), addAttendance);

router.get("/", protect, authorize("admin"), getAllAttendance);

router.get(
    "/student/:studentId",
    protect,
    authorize("admin"),
    getStudentAttendance
);

router.get("/:id", protect, authorize("admin"), getAttendanceById);

router.put("/:id", protect, authorize("admin"), updateAttendance);

router.delete("/:id", protect, authorize("admin"), deleteAttendance);

module.exports = router;
