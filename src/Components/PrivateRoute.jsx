import { Navigate } from "react-router";
import useAuthContex from "../hooks/useAuthContext";

const PrivateRoute = ({children}) => {
    const {user}= useAuthContex();
    if(user===null) <p>Loading....</p>
    return user ? children : <Navigate to='/login'></Navigate>
};


export default PrivateRoute;