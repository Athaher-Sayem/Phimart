import { Link } from "react-router";
import bgImg from "../../../assets/images/banner-image-bg.jpg";
import { t } from "../../../lib/i18n";

const CarouselSlide = ({ title, subtitle, image }) => (
  <section
    className="flex min-h-[480px] items-center bg-cover bg-center px-12"
    style={{ backgroundImage: `url(${bgImg})` }}
  >
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 py-10 md:flex-row md:justify-between">
      <div className="text-center text-gray-900 md:w-1/2 md:text-left">
        <h1 className="text-4xl font-bold text-balance md:text-5xl">{title}</h1>
        <p className="my-4 text-gray-700">{subtitle}</p>
        <Link to="/shop" className="btn btn-primary">
          {t("Shop products")}
        </Link>
      </div>
      <img className="max-h-80 object-contain" src={image} alt="" />
    </div>
  </section>
);

export default CarouselSlide;
