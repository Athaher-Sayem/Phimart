import { Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import ProductPhoto from "../Products/ProductPhoto";

const ProductImageGallery = ({ product }) => {
  const photos = product.images.filter(({ image }) => image);
  if (photos.length < 2) {
    return <ProductPhoto product={product} className="aspect-square w-full rounded-box" />;
  }
  return (
    <Swiper modules={[Navigation]} navigation className="w-full rounded-box border border-base-300">
      {photos.map((photo) => (
        <SwiperSlide key={photo.id}>
          <ProductPhoto product={{ ...product, images: [photo] }} className="aspect-square w-full" />
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default ProductImageGallery;
