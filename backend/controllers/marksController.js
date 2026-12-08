
const Marks = require("../models/Marks");
const Student = require("../models/Student");

// ADD MARKS - ADMIN ONLY
const addMarks = async (req, res) => {
    try {
        const {
            student,
            subject,
            exam,
            totalMarks,
            obtainedMarks,
            academicYear,
            remarks,
        } = req.body;

        if (
            !student ||
            !subject ||
            !exam ||
            totalMarks === undefined ||
            obtainedMarks === undefined ||
            !academicYear
        ) {
            return res.status(400).json({
                success: false,
                message: "All required fields must be provided",
            });
        }

        const studentExists = await Student.findById(student);

        if (!studentExists) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        const marks = await Marks.create({
            student,
            subject,
            exam,
            totalMarks,
            obtainedMarks,
            academicYear,
            remarks,
            addedBy: req.user.id,
        });

        return res.status(201).json({
            success: true,
            message: "Marks added successfully",
            marks,
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Marks already exist for this student, subject, exam and academic year",
            });
        }

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET ALL MARKS - ADMIN ONLY
const getAllMarks = async (req, res) => {
    try {
        const marks = await Marks.find()
            .populate("student", "rollNumber className")
            .populate("addedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: marks.length,
            marks,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// GET MARKS BY STUDENT ID - ADMIN ONLY
const getStudentMarks = async (req, res) => {
    try {
        const { studentId } = req.params;

        const studentExists = await Student.findById(studentId);

        if (!studentExists) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        const marks = await Marks.find({
            student: studentId,
        })
            .populate("student", "rollNumber className")
            .sort({ academicYear: -1, subject: 1 });

        return res.status(200).json({
            success: true,
            count: marks.length,
            marks,
        });

    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: error.message,
        });
    }
};

// GET LOGGED-IN STUDENT'S OWN MARKS - STUDENT ONLY
const getMyMarks = async (req, res) => {
    try {
        // Find Student profile using logged-in User ID
        const student = await Student.findOne({
            user: req.user.id,
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found",
            });
        }

        // Fetch only this student's marks
        const marks = await Marks.find({
            student: student._id,
        })
            .populate("student", "rollNumber className")
            .sort({ academicYear: -1, subject: 1 });

        return res.status(200).json({
            success: true,
            count: marks.length,
            marks,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// UPDATE MARKS - ADMIN ONLY
const updateMarks = async (req, res) => {
    try {
        const { id } = req.params;

        const allowedFields = [
            "subject",
            "exam",
            "totalMarks",
            "obtainedMarks",
            "academicYear",
            "remarks",
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update",
            });
        }

        const marks = await Marks.findById(id);

        if (!marks) {
            return res.status(404).json({
                success: false,
                message: "Marks not found",
            });
        }

        Object.assign(marks, updates);
        await marks.save();

        return res.status(200).json({
            success: true,
            message: "Marks updated successfully",
            marks,
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "These marks already exist",
            });
        }

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// DELETE MARKS - ADMIN ONLY
const deleteMarks = async (req, res) => {
    try {
        const { id } = req.params;

        const marks = await Marks.findByIdAndDelete(id);

        if (!marks) {
            return res.status(404).json({
                success: false,
                message: "Marks not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Marks deleted successfully",
        });

    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    addMarks,
    getAllMarks,
    getStudentMarks,
    getMyMarks,
    updateMarks,
    deleteMarks,
};
