import { useState } from "react";
import { apiError } from "../../lib/format";
import apiClient from "../../services/api-client";

const CouponField = ({ applied, onChange }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    if (!code.trim()) return;
    setBusy(true);
    setError("");
    try {
      const { data } = await apiClient.post("/coupons/check/", { code });
      onChange(data);
    } catch (failure) {
      setError(
        failure.response?.status === 429
          ? "Too many attempts. Wait a minute and try again."
          : apiError(failure)
      );
    } finally {
      setBusy(false);
    }
  };

  if (applied) {
    return (
      <p className="flex items-center justify-between">
        <span>Coupon {applied.code} applied</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(null)}>
          Remove coupon
        </button>
      </p>
    );
  }
  return (
    <div>
      <label className="mb-1 block text-sm font-medium" htmlFor="coupon">
        Coupon (optional)
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          className="input grow"
          maxLength={30}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault(); // Enter applies the coupon, it must not place the order
            apply();
          }}
        />
        <button type="button" className="btn" disabled={busy} onClick={apply}>
          Apply
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
};

export default CouponField;
