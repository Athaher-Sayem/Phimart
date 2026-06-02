import { useContext } from "react"
import AuthContex from "../Contex/AuthContex"

const useAuthContex=()=>{
    console.log("🪝 useAuthContex hook called");
    const context = useContext(AuthContex);
    console.log("🪝 useAuthContex context value:", context);
    if (!context) {
        console.error("❌ useAuthContex returned undefined! AuthProvider might not be wrapping this component");
    }
    return context;
}

export default useAuthContex;