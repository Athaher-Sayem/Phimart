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
import { t } from "../../../lib/i18n";

const HeroCarousel = () => {
  const slides = [
    {
      title: t("Books worth keeping"),
      subtitle: t("Find your next read in our book collection."),
      image: book,
    },
    {
      title: t("Everyday fashion"),
      subtitle: t("Clothing and accessories for every season."),
      image: fashion,
    },
    {
      title: t("Your digital world, connected"),
      subtitle: t("Explore a range of devices for seamless living."),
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
