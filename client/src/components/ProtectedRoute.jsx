import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ErrorState, Loader } from './Feedback';

// Lets one role in. Everyone else goes to the login page or their own dashboard.
// This only guides the user: the server checks the role again on every request.
export default function ProtectedRoute({ role, children }) {
  const { user, loading, error, restore } = useAuth();
  const location = useLocation();

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={restore} />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}
