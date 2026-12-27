import { FiShoppingCart } from "react-icons/fi";
import { Link, NavLink } from "react-router";
import useAuthContext from "../hooks/useAuthContext";
import useCartContext from "../hooks/useCartContext";

const Navbar = () => {
  const { user, ready, logoutUser } = useAuthContext();
  const { itemCount } = useCartContext();
  return (
    <header className="border-b border-base-300 bg-base-100">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3" aria-label="Main">
        <Link to="/" className="mr-4 text-xl font-bold">
          Phimart
        </Link>
        <NavLink to="/shop" className="btn btn-ghost btn-sm">
          Shop
        </NavLink>
        <div className="ml-auto flex items-center gap-2">
          {user && (
            <>
              <Link
                to="/dashboard/cart"
                className="btn btn-ghost btn-sm"
                aria-label={`Cart, ${itemCount} items`}
              >
                <FiShoppingCart className="h-5 w-5" aria-hidden="true" />
                {itemCount}
              </Link>
              <Link to="/dashboard" className="btn btn-ghost btn-sm">
                Account
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={logoutUser}>
                Log out
              </button>
            </>
          )}
          {ready && !user && (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
