
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles, children }) => {
    const token = localStorage.getItem("token");

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        user = null;
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    const role = user.role?.toLowerCase();

    if (!allowedRoles.includes(role)) {
        if (role === "admin") {
            return <Navigate to="/admin/dashboard" replace />;
        }

        if (role === "student") {
            return <Navigate to="/student/dashboard" replace />;
        }

        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
