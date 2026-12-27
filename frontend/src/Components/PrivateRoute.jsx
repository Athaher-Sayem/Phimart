import useAuthContex from "../hooks/useAuthContext";
import { Navigate } from "react-router";

const PrivateRoute = ({ children }) => {
  try {
    console.log("🔐 PrivateRoute rendering START");
    const authContext = useAuthContex();
    console.log("🔐 AuthContext retrieved:", authContext);
    const { user } = authContext;
    console.log("🔐 PrivateRoute rendering, user:", user);
  
    if (user === null) {
      console.log("⏳ User is null, showing loading...");
      return <p>Loading...</p>;
    }
    
    if (!user) {
      console.log("❌ No user, redirecting to /login");
      return <Navigate to="/login"></Navigate>;
    }
    
    console.log("✅ User authenticated, rendering children");
    return children;
  } catch (error) {
    console.error("❌ ERROR in PrivateRoute:", error);
    return <div className="text-red-500">Error loading dashboard: {error.message}</div>;
  }
};

export default PrivateRoute;