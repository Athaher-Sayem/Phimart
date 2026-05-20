import HeroCarousel from "../components/Carousel/HeroCarousel";
import Features from "../components/Features";
import Products from "../Components/Products/Products";

const Home = () => {
  return (
    <div>
      <HeroCarousel />
      <Features />
      <Products/>
    </div>
  );
};

export default Home;