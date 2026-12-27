import { useState } from "react";
import { Link } from "react-router";
import useApi from "../../hooks/useApi";
import { formatMoney } from "../../lib/format";
import ErrorAlert from "../ErrorAlert";
import Loading from "../Loading";
import Stat from "../Stat";
import SalesChart from "./SalesChart";

const ProductList = ({ title, empty, products, note }) => (
  <section>
    <h2 className="mb-2 text-lg font-semibold">{title}</h2>
    {products.length === 0 && <p className="text-base-content/70">{empty}</p>}
    <ul className="divide-y divide-base-300">
      {products.map((product) => (
        <li key={product.id} className="flex justify-between gap-4 py-2">
          <Link to={`/dashboard/products/${product.id}`} className="hover:underline">
            {product.name}
          </Link>
          <span>{note(product)}</span>
        </li>
      ))}
    </ul>
  </section>
);

const StaffDashboard = () => {
  const [days, setDays] = useState(30);
  const { data: report, error, loading } = useApi(`/reports/sales/?days=${days}`);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Shop overview</h1>
        <select
          className="select w-40"
          aria-label="Period"
          value={days}
          onChange={(event) => setDays(Number(event.target.value))}
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>
      <ErrorAlert error={error} />
      {loading && <Loading />}
      {!loading && report && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat title="Sales" value={formatMoney(report.total)} />
            <Stat title="Paid orders" value={report.orders} />
            <Stat title="Orders to confirm" value={report.to_confirm} />
            <Stat title="Orders to ship" value={report.to_ship} />
          </div>
          {report.to_refund > 0 && (
            <p className="alert alert-warning alert-soft">
              Cancelled orders with a refund due: {report.to_refund}
              <Link to="/dashboard/orders" className="link">
                View orders
              </Link>
            </p>
          )}
          <SalesChart daily={report.daily} />
          <div className="grid gap-8 md:grid-cols-2">
            <ProductList
              title="Low stock"
              empty="Every product has more than 5 in stock."
              products={report.low_stock}
              note={(product) => (product.stock === 0 ? "Sold out" : `${product.stock} left`)}
            />
            <ProductList
              title="Best sellers"
              empty="No sales in this period."
              products={report.best_sellers}
              note={(product) => `${product.sold} sold`}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default StaffDashboard;
