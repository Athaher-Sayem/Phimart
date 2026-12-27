const TINTS = ["bg-amber-100", "bg-sky-100", "bg-rose-100", "bg-emerald-100", "bg-violet-100"];

/** The product's photo, or a tinted tile with its initial while it has none. */
const ProductPhoto = ({ product, className = "" }) => {
  const photo = product.images?.find(({ image }) => image);
  if (photo) {
    return <img src={photo.image} alt={product.name} loading="lazy" className={`object-contain ${className}`} />;
  }
  return (
    <div
      aria-hidden="true"
      className={`grid place-items-center text-7xl font-bold text-black/15 ${TINTS[product.category % TINTS.length]} ${className}`}
    >
      {product.name.charAt(0)}
    </div>
  );
};

export default ProductPhoto;
