import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Field from "../components/Field";
import useAuthContext from "../hooks/useAuthContext";
import { t } from "../lib/i18n";

const Login = () => {
  const { register, handleSubmit, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const { loginUser } = useAuthContext();
  const [error, setError] = useState("");
  const { state } = useLocation();
  const navigate = useNavigate();

  const onSubmit = async (credentials) => {
    const result = await loginUser(credentials);
    if (result.success) navigate(state?.from ?? "/dashboard", { replace: true });
    else setError(result.message);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">{t("Log in")}</h1>
      {state?.registered && !error && (
        <div role="status" className="alert alert-success alert-soft mb-4">
          {t("Your account is ready. Log in to continue.")}
        </div>
      )}
      <ErrorAlert error={error} />
      <form className="mt-4 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field
          id="email"
          label={t("Email")}
          type="email"
          autoComplete="email"
          error={errors.email}
          {...register("email", { required: t("Enter your email") })}
        />
        <Field
          id="password"
          label={t("Password")}
          type="password"
          autoComplete="current-password"
          error={errors.password}
          {...register("password", { required: t("Enter your password") })}
        />
        <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? t("Logging in...") : t("Log in")}
        </button>
      </form>
      <p className="mt-6">
        {t("New to Phimart?")}{" "}
        <Link to="/register" state={{ from: state?.from }} className="link">
          {t("Create an account")}
        </Link>
      </p>
    </div>
  );
};

export default Login;
