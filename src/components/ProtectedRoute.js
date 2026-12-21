import { Navigate, Outlet } from "react-router-dom";

// Kept safely for future authentication integration (currently unmounted).
function ProtectedRoute({ role }) {
  let auth = null;
  try {
    auth = JSON.parse(window.localStorage.getItem("auth"));
  } catch {
    auth = null;
  }

  if (!auth) {
    return <Navigate to="/" replace />;
  }

  if (role && auth.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
