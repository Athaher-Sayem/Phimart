// import useAuthContext from "../hooks/useAuthContext";
// import { Navigate } from "react-router";

// const PrivateRoute = ({ children }) => {
//   const { user } = useAuthContext();
//   if (user === null) return <p>Loading...</p>;
//   return user ? children : <Navigate to="/login"></Navigate>;
// };

// export default PrivateRoute;

import { Navigate } from "react-router";
import useAuthContex from "../hooks/useAuthContext";

const PrivateRoute = ({ children }) => {
  const { authTokens } = useAuthContex();

  return authTokens ? children : <Navigate to="/login" />;
};

export default PrivateRoute;