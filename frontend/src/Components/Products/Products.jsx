import { useEffect, useState } from "react";
import ProductsItem from "./ProductsItem";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

import ErrorAlert from "../ErrorAlert";
import apiClient from "../../services/api-client";

const Products = () => {
    const [products, setProducts] = useState([]);
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true);

        apiClient
            .get("/products/")
            .then((res) => setProducts(res.data.results))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    return (
        <section className="py-20 bg-gray-100">

            {/* Header */}
            <div className="max-w-7xl mx-auto flex justify-between items-center px-4 mb-10">

                <div>
                    <h2 className="text-3xl md:text-5xl font-bold text-red-600">
                        Trending Products
                    </h2>

                    <p className="text-gray-500 mt-2">
                        Discover our most popular items
                    </p>
                </div>


                <a
                    href="/products"
                    className="btn btn-secondary rounded-full px-6"
                >
                    View All
                </a>

            </div>


            {/* Loading */}
            {isLoading && (

                <div className="flex justify-center py-12">

                    <span className="loading loading-spinner loading-lg text-secondary">

                    </span>

                </div>

            )}


            {/* Error */}
            {error && <ErrorAlert error={error} />}


            {/* Products Slider */}

            {!isLoading &&
                !error &&
                products.length > 0 && (

                    <Swiper
                        modules={[Navigation]}
                        navigation
                        spaceBetween={20}
                        slidesPerView={1}
                        breakpoints={{
                            640: {
                                slidesPerView: 2,
                            },

                            1024: {
                                slidesPerView: 3,
                            },

                            1280: {
                                slidesPerView: 4,
                            },
                        }}
                        className="max-w-7xl mx-auto px-4"
                    >

                        {products.map((product) => (

                            <SwiperSlide
                                key={product.id}
                            >

                                <ProductsItem
                                    product={product}
                                />

                            </SwiperSlide>

                        ))}

                    </Swiper>

                )}


            {/* Empty */}

            {!isLoading &&
                !error &&
                products.length === 0 && (

                    <p className="text-center text-gray-500 text-lg">

                        No Products Available

                    </p>

                )}

        </section>
    );
};

export default Products;