import { FiShoppingCart } from "react-icons/fi";
import { Link, NavLink } from "react-router";
import useAuthContext from "../hooks/useAuthContext";
import useCartContext from "../hooks/useCartContext";
import { language, switchLanguage, t } from "../lib/i18n";

const Navbar = () => {
  const { user, ready, logoutUser } = useAuthContext();
  const { itemCount } = useCartContext();
  return (
    <header className="border-b border-base-300 bg-base-100">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3" aria-label={t("Main")}>
        <Link to="/" className="mr-4 text-xl font-bold">
          Phimart
        </Link>
        <NavLink to="/shop" className="btn btn-ghost btn-sm">
          {t("Shop")}
        </NavLink>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn btn-ghost btn-sm" onClick={switchLanguage}>
            {language === "bn" ? <span lang="en">English</span> : <span lang="bn">বাংলা</span>}
          </button>
          {user && (
            <>
              <Link
                to="/dashboard/cart"
                className="btn btn-ghost btn-sm"
                aria-label={t("Cart, {n} items", { n: itemCount })}
              >
                <FiShoppingCart className="h-5 w-5" aria-hidden="true" />
                {itemCount}
              </Link>
              <Link to="/dashboard" className="btn btn-ghost btn-sm">
                {t("Account")}
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={logoutUser}>
                {t("Log out")}
              </button>
            </>
          )}
          {ready && !user && (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                {t("Log in")}
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                {t("Sign up")}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
