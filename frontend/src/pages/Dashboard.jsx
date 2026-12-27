import { Link } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Loading from "../components/Loading";
import useApi from "../hooks/useApi";
import useAuthContext from "../hooks/useAuthContext";
import { formatDate, formatMoney } from "../lib/format";

const Stat = ({ title, value }) => (
  <div className="rounded-box border border-base-300 bg-base-100 p-5">
    <p className="text-sm text-base-content/70">{title}</p>
    <p className="mt-1 text-2xl font-bold">{value}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuthContext();
  const { data: orders, error, loading } = useApi("/orders/");
  if (loading) return <Loading />;
  if (!orders) return <ErrorAlert error={error} />;

  const kept = orders.filter((order) => order.status !== "Canceled");
  const open = kept.filter((order) => order.status !== "Delivered");
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-bold">Hello, {user.first_name || user.email}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat title={user.is_staff ? "Orders received" : "Orders placed"} value={kept.length} />
        <Stat title="Still in progress" value={open.length} />
        <Stat
          title="Order value"
          value={formatMoney(kept.reduce((sum, order) => sum + Number(order.total_price), 0))}
        />
      </div>
      <div className="mt-10 mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent orders</h2>
        <Link to="/dashboard/orders" className="link">
          View all orders
        </Link>
      </div>
      {orders.length === 0 && <p>There are no orders yet.</p>}
      <ul className="divide-y divide-base-300">
        {orders.slice(0, 5).map((order) => (
          <li key={order.id} className="flex flex-wrap justify-between gap-3 py-3">
            <span>{formatDate(order.created_at)}</span>
            <span>{order.status}</span>
            <span className="font-medium">{formatMoney(order.total_price)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Dashboard;
