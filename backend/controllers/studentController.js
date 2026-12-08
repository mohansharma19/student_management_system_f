
const Student = require("../models/Student");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// =====================================
// ADD OR LINK STUDENT
// =====================================
const addStudent = async (req, res) => {
    let createdUser = null;
    let createdStudent = null;

    try {
        const {
            name,
            email,
            password,
            rollNumber,
            className,
            section,
            dateOfBirth,
            gender,
            phone,
            address,
            parentName,
            parentPhone,
        } = req.body;

        if (
            !email?.trim() ||
            !rollNumber?.trim() ||
            !className?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Email, roll number and class are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedRollNumber = rollNumber.trim();

        // Check duplicate roll number
        const existingStudent = await Student.findOne({
            rollNumber: normalizedRollNumber,
        });

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: "Roll number already exists",
            });
        }

        // Find existing User account
        let user = await User.findOne({
            email: normalizedEmail,
        });

        if (user) {
            if (user.role !== "student") {
                return res.status(409).json({
                    success: false,
                    message: "This email belongs to another user role",
                });
            }

            // Check existing Student profile
            const existingProfile = await Student.findOne({
                user: user._id,
            });

            if (existingProfile) {
                return res.status(409).json({
                    success: false,
                    message: "Student profile already exists",
                });
            }

        } else {
            // Create new User
            if (!name?.trim() || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Name and password are required for a new student",
                });
            }

            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 6 characters",
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            user = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: "student",
                isEmailVerified: true,
            });

            createdUser = user;
        }

        // Create Student profile
        createdStudent = await Student.create({
            user: user._id,
            rollNumber: normalizedRollNumber,
            className: className.trim(),
            section: section?.trim() || "",
            dateOfBirth: dateOfBirth || undefined,
            gender: gender || undefined,
            phone: phone?.trim() || "",
            address: address?.trim() || "",
            parentName: parentName?.trim() || "",
            parentPhone: parentPhone?.trim() || "",
        });

        await createdStudent.populate("user", "name email");

        return res.status(201).json({
            success: true,
            message: createdUser
                ? "Student added successfully"
                : "Existing student account linked successfully",
            student: createdStudent,
        });

    } catch (error) {
        console.error("ADD STUDENT ERROR:", error);

        if (createdStudent) {
            await Student.findByIdAndDelete(createdStudent._id).catch(
                (rollbackError) => {
                    console.error("STUDENT ROLLBACK ERROR:", rollbackError);
                }
            );
        }

        if (createdUser) {
            await User.findByIdAndDelete(createdUser._id).catch(
                (rollbackError) => {
                    console.error("USER ROLLBACK ERROR:", rollbackError);
                }
            );
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or roll number already exists",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to add student",
            error: error.message,
        });
    }
};


// =====================================
// GET ALL STUDENTS
// =====================================
const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: students.length,
            students,
        });

    } catch (error) {
        console.error("GET ALL STUDENTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch students",
            error: error.message,
        });
    }
};


// =====================================
// GET SINGLE STUDENT
// =====================================
const getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id)
            .populate("user", "name email");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        return res.status(200).json({
            success: true,
            student,
        });

    } catch (error) {
        console.error("GET STUDENT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch student",
            error: error.message,
        });
    }
};


// =====================================
// UPDATE STUDENT
// =====================================
const updateStudent = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
        } = req.body;

        // Find Student
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        // Find linked User
        const user = await User.findById(student.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Linked user account not found",
            });
        }

        // =================================
        // UPDATE USER DETAILS
        // =================================

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty",
                });
            }

            user.name = name.trim();
        }

        if (email !== undefined) {
            if (!email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Email cannot be empty",
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            // Check duplicate email
            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: user._id },
            });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
            }

            user.email = normalizedEmail;
        }

        // Update password only if provided
        if (password && password.trim()) {
            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 6 characters",
                });
            }

            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();

        // =================================
        // UPDATE STUDENT DETAILS
        // =================================

        const allowedFields = [
            "className",
            "section",
            "dateOfBirth",
            "gender",
            "phone",
            "address",
            "parentName",
            "parentPhone",
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                student[field] = req.body[field];
            }
        });

        // Roll number intentionally not updated
        await student.save();

        // Return updated student with user details
        await student.populate("user", "name email");

        return res.status(200).json({
            success: true,
            message: "Student updated successfully",
            student,
        });

    } catch (error) {
        console.error("UPDATE STUDENT ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already exists",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update student",
            error: error.message,
        });
    }
};


// =====================================
// DELETE STUDENT PROFILE
// =====================================
const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found",
            });
        }

        // Delete only Student profile
        // Keep User account safe
        await student.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Student profile deleted successfully",
        });

    } catch (error) {
        console.error("DELETE STUDENT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete student",
            error: error.message,
        });
    }
};


// =====================================
// GET LOGGED-IN STUDENT PROFILE
// =====================================
const getMyStudentProfile = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication failed",
            });
        }

        const user = await User.findById(userId).select(
            "_id name email role isEmailVerified"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found",
            });
        }

        if (user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can access this profile",
            });
        }

        const student = await Student.findOne({
            user: user._id,
        }).populate("user", "name email");

        if (!student) {
            console.error("STUDENT PROFILE MISSING:", {
                userId: user._id.toString(),
                email: user.email,
            });

            return res.status(404).json({
                success: false,
                profileMissing: true,
                message: "Student profile is not linked to this account.",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                },
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student profile fetched successfully",
            student,
        });

    } catch (error) {
        console.error("GET MY STUDENT PROFILE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch student profile",
            error: error.message,
        });
    }
};


// =====================================
// EXPORT
// =====================================
module.exports = {
    addStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    getMyStudentProfile,
};
