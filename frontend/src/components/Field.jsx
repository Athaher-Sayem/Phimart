/** A labelled input wired to react-hook-form's register(). */
const Field = ({ label, error, id, ...input }) => (
  <div>
    <label className="mb-1 block text-sm font-medium" htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      className={`input w-full ${error ? "input-error" : ""}`}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      {...input}
    />
    {error && (
      <p id={`${id}-error`} className="mt-1 text-sm text-error">
        {error.message}
      </p>
    )}
  </div>
);

export default Field;
