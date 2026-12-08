
import { Routes, Route, Navigate } from "react-router-dom";

// Layout
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyLogin from "./pages/VerifyLogin";

// Public Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Features from "./pages/Features";

// Dashboard Pages
import Admindashboard from "./pages/Admindashboard";
import StudentDashboard from "./pages/StudentDashboard";

// Common Pages
import Profile from "./pages/Profile";
import Marks from "./pages/Marks";
import Attendence from "./pages/Attendence";

// Admin Pages
import Students from "./pages/Students";
import Homework from "./pages/Homework";
import DailyReport from "./pages/DailyReport";

// Student Pages
import DailyProgress from "./pages/DailyProgress/DailyProgress";
import HomeworkSubmission from "./pages/HomeworkSubmission";

const App = () => {
    return (
        <Routes>

            {/* Authentication */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<VerifyLogin />} />

            {/* Public Pages */}
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/features" element={<Features />} />
                <Route path="/contact" element={<Contact />} />
            </Route>

            {/* Protected Pages */}
            <Route element={<Layout />}>

                {/* Admin Dashboard */}
                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Admindashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Students Management */}
                <Route
                    path="/students"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Students />
                        </ProtectedRoute>
                    }
                />

                {/* Student Dashboard */}
                <Route
                    path="/student/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={["student"]}>
                            <StudentDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Attendance - Both Roles */}
                <Route
                    path="/attendance"
                    element={
                        <ProtectedRoute allowedRoles={["admin", "student"]}>
                            <Attendence />
                        </ProtectedRoute>
                    }
                />

                {/* Marks - Both Roles */}
                <Route
                    path="/marks"
                    element={
                        <ProtectedRoute allowedRoles={["admin", "student"]}>
                            <Marks />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Daily Report */}
                <Route
                    path="/daily-report"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <DailyReport />
                        </ProtectedRoute>
                    }
                />

                {/* Student Daily Tasks */}
                <Route
                    path="/daily-progress"
                    element={
                        <ProtectedRoute allowedRoles={["student"]}>
                            <DailyProgress />
                        </ProtectedRoute>
                    }
                />

                {/* Admin Homework Management */}
                <Route
                    path="/homework"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Homework />
                        </ProtectedRoute>
                    }
                />

                {/* Student Homework Submission */}
                <Route
                    path="/homework-submission"
                    element={
                        <ProtectedRoute allowedRoles={["student"]}>
                            <HomeworkSubmission />
                        </ProtectedRoute>
                    }
                />

                {/* Profile - Both Roles */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute allowedRoles={["admin", "student"]}>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

            </Route>

            {/* Unknown Routes */}
            <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
    );
};

export default App;
