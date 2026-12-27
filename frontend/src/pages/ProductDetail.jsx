import { FaArrowLeft } from "react-icons/fa";
import { Link, useParams } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Loading from "../components/Loading";
import AddToCartButton from "../components/ProductDetails/AddToCartButton";
import ProductImageGallery from "../components/ProductDetails/ProductImageGallery";
import useApi from "../hooks/useApi";
import { formatMoney } from "../lib/format";

const ProductDetail = () => {
  const { productId } = useParams();
  const { data: product, error, loading } = useApi(`/products/${productId}/`);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/shop" className="mb-6 inline-flex items-center gap-2 text-sm hover:underline">
        <FaArrowLeft aria-hidden="true" /> Back to products
      </Link>
      {loading && <Loading />}
      <ErrorAlert error={error} />
      {!loading && product && (
        <div className="grid gap-10 md:grid-cols-2">
          <ProductImageGallery product={product} />
          <div>
            <h1 className="text-3xl font-bold text-balance">{product.name}</h1>
            <p className="mt-3 text-2xl font-semibold">{formatMoney(product.price)}</p>
            <p className="mt-6 text-base-content/80">{product.description}</p>
            <p className={`my-6 font-medium ${product.stock > 0 ? "text-green-700" : "text-red-700"}`}>
              {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
            </p>
            <AddToCartButton key={product.id} product={product} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
