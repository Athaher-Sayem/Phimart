import { Navigate, useLocation } from "react-router";
import useAuthContext from "../hooks/useAuthContext";
import Loading from "./Loading";

const PrivateRoute = ({ children }) => {
  const { user, ready } = useAuthContext();
  const { pathname } = useLocation();
  if (!ready) return <Loading />;
  return user ? children : <Navigate to="/login" replace state={{ from: pathname }} />;
};

export default PrivateRoute;
