import { Navigate, Outlet } from "react-router";
import useAuthContext from "../hooks/useAuthContext";

const StaffRoute = () => {
  const { user } = useAuthContext();
  return user.is_staff ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

export default StaffRoute;
