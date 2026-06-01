import { Navigate } from "react-router";
import useAuthContex from "../hooks/useAuthContext";

const PrivateRoute = ({children}) => {
    const {user}= useAuthContex();
    return user ? children : <Navigate to='/login'></Navigate>
};


export default PrivateRoute;