import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Loading from "../components/Loading";
import OrderCard from "../components/Orders/OrderCard";
import useApi from "../hooks/useApi";
import useAuthContext from "../hooks/useAuthContext";
import { apiError } from "../lib/format";
import apiClient, { openPaymentPage } from "../services/api-client";
import { t } from "../lib/i18n";

const PAYMENT_NOTES = {
  paid: ["alert-success", t("Thank you. Your payment is confirmed.")],
  unpaid: ["alert-warning", t("The payment was not completed. You can try again below.")],
  checking: ["alert-info", t("We are still checking your payment. Refresh this page in a minute.")],
};

const Orders = () => {
  const { user } = useAuthContext();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const note = PAYMENT_NOTES[params.get("payment")];
  const { data: orders, error, loading, setData } = useApi("/orders/");
  const [actionError, setActionError] = useState(state?.payError ?? "");

  const change = async (orderId, request) => {
    setActionError("");
    try {
      const { data } = await request();
      setData((current) =>
        current.map((order) => (order.id === orderId ? data : order))
      );
    } catch (failure) {
      setActionError(apiError(failure));
    }
  };
  const cancel = (id) => change(id, () => apiClient.post(`/orders/${id}/cancel/`));
  const pay = async (id) => {
    setActionError("");
    try {
      window.location.assign(await openPaymentPage(id));
    } catch (failure) {
      setActionError(apiError(failure));
    }
  };
  const setStatus = (id, status) =>
    change(id, () => apiClient.patch(`/orders/${id}/update_status/`, { status }));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-2xl font-bold">{user.is_staff ? t("All orders") : t("Your orders")}</h1>
      {state?.placed && (
        <div role="status" className="alert alert-success alert-soft mb-6">
          {t("Thank you. Your order has been placed.")}
        </div>
      )}
      {note && (
        <div role="status" className={`alert alert-soft mb-6 ${note[0]}`}>
          {note[1]}
        </div>
      )}
      <ErrorAlert error={error || actionError} />
      {loading && <Loading />}
      {orders?.length === 0 && (
        <div className="py-16 text-center">
          <p>{t("There are no orders yet.")}</p>
          <Link to="/shop" className="btn btn-primary mt-4">
            {t("Browse products")}
          </Link>
        </div>
      )}
      <div className="mt-4 space-y-6">
        {orders?.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            isStaff={user.is_staff}
            onPay={order.user === user.id ? () => pay(order.id) : null}
            onCancel={() => cancel(order.id)}
            onStatus={(status) => setStatus(order.id, status)}
          />
        ))}
      </div>
    </div>
  );
};

export default Orders;
