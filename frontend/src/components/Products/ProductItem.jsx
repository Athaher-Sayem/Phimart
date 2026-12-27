import { Link } from "react-router";
import { formatMoney } from "../../lib/format";
import Rating from "../Rating";
import ProductPhoto from "./ProductPhoto";
import { t } from "../../lib/i18n";

const ProductItem = ({ product }) => (
  <Link
    to={`/shop/${product.id}`}
    className="group block overflow-hidden rounded-box border border-base-300 bg-base-100 transition-shadow hover:shadow-lg"
  >
    <ProductPhoto product={product} className="aspect-[4/3] w-full" />
    <div className="p-4">
      <h3 className="font-semibold group-hover:underline">{product.name}</h3>
      {product.review_count > 0 && <Rating value={product.rating} count={product.review_count} />}
      <div className="mt-2 flex items-baseline justify-between">
        <span className="text-lg font-bold">{formatMoney(product.price)}</span>
        {product.stock === 0 && <span className="text-sm text-error">{t("Sold out")}</span>}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="text-sm text-warning-content">{t("Only {n} left", { n: product.stock })}</span>
        )}
      </div>
    </div>
  </Link>
);

export default ProductItem;
