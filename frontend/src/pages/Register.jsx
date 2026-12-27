import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Field from "../components/Field";
import useAuthContext from "../hooks/useAuthContext";
import { t } from "../lib/i18n";

const Register = () => {
  const { register, handleSubmit, getValues, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const { registerUser } = useAuthContext();
  const [error, setError] = useState("");
  const { state } = useLocation();
  const navigate = useNavigate();

  const onSubmit = async (form) => {
    const details = { ...form };
    delete details.confirm_password;
    const result = await registerUser(details);
    if (result.success) navigate("/login", { state: { registered: true, from: state?.from } });
    else setError(result.message);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">{t("Create an account")}</h1>
      <ErrorAlert error={error} />
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
        <Field
          id="first_name"
          label={t("First name")}
          autoComplete="given-name"
          error={errors.first_name}
          {...register("first_name", { required: t("Enter your first name") })}
        />
        <Field
          id="last_name"
          label={t("Last name")}
          autoComplete="family-name"
          error={errors.last_name}
          {...register("last_name", { required: t("Enter your last name") })}
        />
        <Field
          id="email"
          label={t("Email")}
          type="email"
          autoComplete="email"
          error={errors.email}
          {...register("email", { required: t("Enter your email") })}
        />
        <Field
          id="address"
          label={t("Address (optional)")}
          autoComplete="street-address"
          {...register("address")}
        />
        <Field
          id="phone_number"
          label={t("Phone number (optional)")}
          type="tel"
          autoComplete="tel"
          error={errors.phone_number}
          {...register("phone_number", {
            maxLength: { value: 15, message: t("Use at most 15 characters") },
          })}
        />
        <Field
          id="password"
          label={t("Password")}
          type="password"
          autoComplete="new-password"
          error={errors.password}
          {...register("password", {
            required: t("Choose a password"),
            minLength: { value: 8, message: t("Use at least 8 characters") },
          })}
        />
        <Field
          id="confirm_password"
          label={t("Repeat password")}
          type="password"
          autoComplete="new-password"
          error={errors.confirm_password}
          {...register("confirm_password", {
            validate: (value) => value === getValues("password") || t("The passwords do not match"),
          })}
        />
        <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? t("Creating account...") : t("Create account")}
        </button>
      </form>
      <p className="mt-6">
        {t("Already have an account?")}{" "}
        <Link to="/login" className="link">
          {t("Log in")}
        </Link>
      </p>
    </div>
  );
};

export default Register;
