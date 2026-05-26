
import useAuthContex from '../hooks/useAuthContext';

const Login = () => {

    const {loginUser} = useAuthContex();

    return (
        <div>
            <h1>This is login page</h1>
            <button onClick={()=>loginUser("sayem@gmail.com","sayem")}>Click me</button>
        </div>
    );
};

export default Login;