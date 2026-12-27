import { useState } from "react";
import { useForm } from "react-hook-form";
import ErrorAlert from "../components/ErrorAlert";
import Field from "../components/Field";
import useAuthContext from "../hooks/useAuthContext";

const FormSection = ({ title, button, done, save, onSaved, defaultValues, children }) => {
  const form = useForm({ defaultValues });
  const [result, setResult] = useState(null);
  const onSubmit = async (data) => {
    const outcome = await save(data);
    setResult(outcome);
    if (outcome.success) onSaved?.(form);
  };
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        {children(form)}
        <ErrorAlert error={result?.message} />
        {result?.success && (
          <div role="status" className="alert alert-success alert-soft">
            {done}
          </div>
        )}
        <button className="btn btn-primary" disabled={form.formState.isSubmitting}>
          {button}
        </button>
      </form>
    </section>
  );
};

const Profile = () => {
  const { user, updateUserProfile, changePassword } = useAuthContext();
  const { first_name, last_name, address, phone_number } = user;
  return (
    <div className="mx-auto max-w-xl space-y-12">
      <h1 className="text-2xl font-bold">Your profile</h1>
      <FormSection
        title="Details"
        button="Save details"
        done="Your details are saved."
        save={updateUserProfile}
        defaultValues={{ first_name, last_name, address: address ?? "", phone_number: phone_number ?? "" }}
      >
        {({ register, formState: { errors } }) => (
          <>
            <Field
              id="first_name"
              label="First name"
              error={errors.first_name}
              {...register("first_name", { required: "Enter your first name" })}
            />
            <Field id="last_name" label="Last name" {...register("last_name")} />
            <Field id="address" label="Address" {...register("address")} />
            <Field id="phone_number" label="Phone number" type="tel" {...register("phone_number")} />
          </>
        )}
      </FormSection>
      <FormSection
        title="Password"
        button="Change password"
        done="Your password is changed."
        save={changePassword}
        onSaved={(form) => form.reset()}
        defaultValues={{ current_password: "", new_password: "" }}
      >
        {({ register, formState: { errors } }) => (
          <>
            <Field
              id="current_password"
              label="Current password"
              type="password"
              autoComplete="current-password"
              error={errors.current_password}
              {...register("current_password", { required: "Enter your current password" })}
            />
            <Field
              id="new_password"
              label="New password"
              type="password"
              autoComplete="new-password"
              error={errors.new_password}
              {...register("new_password", {
                required: "Choose a new password",
                minLength: { value: 8, message: "Use at least 8 characters" },
              })}
            />
          </>
        )}
      </FormSection>
    </div>
  );
};

export default Profile;
