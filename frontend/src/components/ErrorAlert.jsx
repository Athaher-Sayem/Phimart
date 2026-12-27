const ErrorAlert = ({ error }) =>
  error ? (
    <div role="alert" className="alert alert-error alert-soft">
      {error}
    </div>
  ) : null;

export default ErrorAlert;
