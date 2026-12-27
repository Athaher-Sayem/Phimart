import { Link } from "react-router";
import { t } from "../lib/i18n";

const NotFound = () => (
  <div className="px-4 py-24 text-center">
    <h1 className="text-3xl font-bold">{t("Page not found")}</h1>
    <Link to="/shop" className="btn btn-primary mt-6">
      {t("Go to the shop")}
    </Link>
  </div>
);

export default NotFound;
