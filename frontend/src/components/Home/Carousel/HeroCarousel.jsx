// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

// import required modules
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import CarouselSlide from "./CarouselSlide";
import book from "../../../assets/images/book.png";
import fashion from "../../../assets/images/fashion.png";
import technology from "../../../assets/images/technology.png";

const HeroCarousel = () => {
  const slides = [
    {
      title: "Books worth keeping",
      subtitle: "Find your next read in our book collection.",
      image: book,
    },
    {
      title: "Everyday fashion",
      subtitle: "Clothing and accessories for every season.",
      image: fashion,
    },
    {
      title: "Your digital world, connected",
      subtitle: "Explore a range of devices for seamless living.",
      image: technology,
    },
  ];

  return (
    <>
      <Swiper
        autoplay={{
          delay: 6000,
          disableOnInteraction: true, pauseOnMouseEnter: true,
        }}
        pagination={{
          clickable: true,
        }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation]}
        className="mySwiper"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            <CarouselSlide
              title={slide.title}
              subtitle={slide.subtitle}
              image={slide.image}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </>
  );
};

export default HeroCarousel;
