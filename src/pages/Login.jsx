import React, { useContext } from 'react';
import AuthContex from '../Contex/AuthContex';

const Login = () => {

    const {loginUser} = useContext(AuthContex);

    return (
        <div>
            <h1>This is login page</h1>
            <button onClick={()=>loginUser("sayem@gmail.com","sayem")}>Click me</button>
        </div>
    );
};

export default Login;