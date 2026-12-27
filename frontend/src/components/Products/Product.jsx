import { Link } from "react-router";
import useApi from "../../hooks/useApi";
import ErrorAlert from "../ErrorAlert";
import Loading from "../Loading";
import ProductItem from "./ProductItem";
import { t } from "../../lib/i18n";

const Product = () => {
  const { data, error, loading } = useApi("/products/?ordering=-updated_at");
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t("New in the shop")}</h2>
        <Link to="/shop" className="link">
          {t("View all products")}
        </Link>
      </div>
      {loading && <Loading />}
      <ErrorAlert error={error} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {data?.results.slice(0, 8).map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default Product;
