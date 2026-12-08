import { Navigate, Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth";

export default function ProtectedRoute() {
  const location = useLocation();

  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="
        min-h-screen flex
        items-center justify-center
      "
      >
        Restoring session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
