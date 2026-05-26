import HeroCarousel from "../components/Carousel/HeroCarousel";
import Category from "../Components/Category/Category";
import DiscountSection from "../Components/Discount/DiscountSection";
import Features from "../components/Features";
import Products from "../Components/Products/Products";

const Home = () => {
  return (
    <div>
      <HeroCarousel />
      <Features />
      <Category/>
      <Products/>
      <DiscountSection/>
    </div>
  );
};

export default Home;