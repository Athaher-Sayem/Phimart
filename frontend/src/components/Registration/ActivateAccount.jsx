import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import apiClient from "../../services/api-client";
import ErrorAlert from "../ErrorAlert";
import Loading from "../Loading";

const ActivateAccount = () => {
  const [status, setStatus] = useState("working");
  const { uid, token } = useParams();

  useEffect(() => {
    apiClient
      .post("/auth/users/activation/", { uid, token })
      .then(() => setStatus("done"))
      .catch(() => setStatus("failed"));
  }, [uid, token]);

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold">Account activation</h1>
      {status === "working" && <Loading />}
      {status === "failed" && (
        <ErrorAlert error="This activation link is invalid or was already used." />
      )}
      {status === "done" && <p role="status">Your account is active.</p>}
      {status !== "working" && (
        <Link to="/login" className="btn btn-primary mt-6">
          Go to login
        </Link>
      )}
    </div>
  );
};

export default ActivateAccount;
