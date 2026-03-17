import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="spinner"></div>;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Redirect new users to onboarding if they haven't completed it
    // NOTE: existing users might not have isOnboarded field (undefined). Treat undefined as true.
    const isOnboarded = user.isOnboarded !== false;

    if (!isOnboarded && window.location.pathname !== '/onboarding') {
        return <Navigate to="/onboarding" replace />;
    }

    return children;
};

export default ProtectedRoute;
