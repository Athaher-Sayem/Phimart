import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import CouponField from "../components/Cart/CouponField";
import ErrorAlert from "../components/ErrorAlert";
import Field from "../components/Field";
import Loading from "../components/Loading";
import useApi from "../hooks/useApi";
import useAuthContext from "../hooks/useAuthContext";
import useCartContext from "../hooks/useCartContext";
import { apiError, formatMoney } from "../lib/format";
import { openPaymentPage } from "../services/api-client";
import { t } from "../lib/i18n";

const Checkout = () => {
  const { user } = useAuthContext();
  const { cart, placeOrder } = useCartContext();
  const { data: options, loading } = useApi("/payments/options/");
  const [error, setError] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const navigate = useNavigate();
  const { register, handleSubmit, formState } = useForm({
    defaultValues: {
      shipping_address: user.address ?? "",
      phone_number: user.phone_number ?? "",
      payment_method: "Cash on delivery",
    },
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = async (details) => {
    setError("");
    setLeaving(true);
    let order;
    try {
      order = await placeOrder({ ...details, coupon_code: coupon?.code ?? "" });
    } catch (failure) {
      setError(apiError(failure));
      setLeaving(false);
      return;
    }
    if (order.payment_method !== "Online") {
      navigate("/dashboard/orders", { state: { placed: order.id } });
      return;
    }
    try {
      window.location.assign(await openPaymentPage(order.id));
    } catch (failure) {
      // The order exists, so the customer can pay from the orders page.
      navigate("/dashboard/orders", { state: { payError: apiError(failure) } });
    }
  };

  if (loading || !cart) return <Loading />;
  if (cart.items.length === 0 && !leaving) {
    return (
      <div className="py-16 text-center">
        <p>{t("Your cart is empty.")}</p>
        <Link to="/shop" className="btn btn-primary mt-4">
          {t("Browse products")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-2xl font-bold">{t("Checkout")}</h1>
      <ErrorAlert error={error} />
      <form className="mt-4 space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field
          id="shipping_address"
          label={t("Delivery address")}
          autoComplete="street-address"
          error={errors.shipping_address}
          {...register("shipping_address", { required: t("Enter the delivery address") })}
        />
        <Field
          id="phone_number"
          label={t("Phone number")}
          type="tel"
          autoComplete="tel"
          error={errors.phone_number}
          {...register("phone_number", {
            required: t("Enter a phone number for the courier"),
            pattern: { value: /^\+?[0-9][0-9 -]{6,18}$/, message: t("Enter a valid phone number") },
          })}
        />
        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-medium">{t("Payment")}</legend>
          <label className="flex items-center gap-3">
            <input type="radio" className="radio" value="Cash on delivery" {...register("payment_method")} />
            {t("Cash on delivery")}
          </label>
          {options?.online && (
            <label className="flex items-center gap-3">
              <input type="radio" className="radio" value="Online" {...register("payment_method")} />
              {t("Card or mobile banking")}
            </label>
          )}
        </fieldset>
        <CouponField applied={coupon} onChange={setCoupon} />
        {coupon && (
          <p className="flex justify-between">
            <span>{t("Discount")}</span>
            <span>-{formatMoney(coupon.discount)}</span>
          </p>
        )}
        <p className="flex justify-between border-t border-base-300 pt-4 text-lg font-semibold">
          <span>{t("Total")}</span>
          <span>{formatMoney(coupon ? coupon.total : cart.total_price)}</span>
        </p>
        <button className="btn btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? t("Placing order...") : t("Place order")}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
