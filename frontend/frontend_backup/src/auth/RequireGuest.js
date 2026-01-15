import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireGuest() {
  const { token } = useAuth();
  const location = useLocation();

  if (token) {
    const next = location.state?.from || "/dashboard";
    return <Navigate to={next} replace />;
  }

  return <Outlet />;
}
