import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import useAuthContext from "../hooks/useAuthContext";
import ErroAlert from "../components/ErroAlert";
import { useState } from "react";

const Login = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const { errorMsg, loginUser, authTokens } = useAuthContext();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      await loginUser(data);

      // wait a small tick so state updates
      setTimeout(() => {
        navigate("/dashboard");
      }, 100);
    } catch (error) {
      console.log("Login Failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12 bg-base-200">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">

          {errorMsg && <ErroAlert error={errorMsg} />}

          <h2 className="card-title text-2xl font-bold">Sign in</h2>

          <form className="space-y-4 mt-4" onSubmit={handleSubmit(onSubmit)}>

            <input
              type="email"
              placeholder="email"
              className="input input-bordered w-full"
              {...register("email", { required: "Email is required" })}
            />

            <input
              type="password"
              placeholder="password"
              className="input input-bordered w-full"
              {...register("password", { required: "Password is required" })}
            />

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? "Logging In..." : "Login"}
            </button>

          </form>

          <div className="text-center mt-4">
            <p>
              Don’t have an account?{" "}
              <Link to="/register">Sign up</Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;