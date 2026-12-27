import { NavLink, Outlet } from "react-router";
import useAuthContext from "../hooks/useAuthContext";
import Navbar from "./Navbar";
import { t } from "../lib/i18n";

const DashboardLayout = () => {
  const { user } = useAuthContext();
  const links = [
    ["/dashboard", t("Overview")],
    ["/dashboard/orders", user.is_staff ? t("All orders") : t("Orders")],
    ...(user.is_staff ? [["/dashboard/products", t("Products")]] : []),
    ["/dashboard/cart", t("Cart")],
    ["/dashboard/wishlist", t("Wishlist")],
    ["/dashboard/profile", t("Profile")],
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <nav className="border-b border-base-300" aria-label={t("Account")}>
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) => `btn btn-sm ${isActive ? "btn-active" : "btn-ghost"}`}
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      <main className="grow px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
