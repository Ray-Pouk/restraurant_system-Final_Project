
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, adminOnly = false }) {
    const { user, loading, isAdmin } = useAuth();

    // Wait for session check
    if (loading) {
        return <p>Loading account...</p>;
    }

    // Require login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Require admin access
    if (adminOnly && !isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;
