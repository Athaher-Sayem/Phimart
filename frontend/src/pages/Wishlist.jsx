import { Link } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Loading from "../components/Loading";
import ProductItem from "../components/Products/ProductItem";
import useApi from "../hooks/useApi";

const Wishlist = () => {
  const { data: products, error, loading } = useApi("/wishlist/");
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-bold">Your wishlist</h1>
      {loading && <Loading />}
      <ErrorAlert error={error} />
      {products?.length === 0 && (
        <div className="py-16 text-center">
          <p>You have not saved any products yet.</p>
          <Link to="/shop" className="btn btn-primary mt-4">
            Browse products
          </Link>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products?.map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
