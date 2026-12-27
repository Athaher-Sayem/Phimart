import { Route, Routes } from "react-router";
import PrivateRoute from "../components/PrivateRoute";
import StaffRoute from "../components/StaffRoute";
import ActivateAccount from "../components/Registration/ActivateAccount";
import DashboardLayout from "../layouts/DashboardLayout";
import MainLayout from "../layouts/MainLayout";
import About from "../pages/About";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Dashboard from "../pages/Dashboard";
import Home from "../pages/Home";
import Login from "../pages/Login";
import NotFound from "../pages/NotFound";
import ManageProducts from "../pages/ManageProducts";
import Orders from "../pages/Orders";
import ProductEditor from "../pages/ProductEditor";
import ProductDetail from "../pages/ProductDetail";
import Profile from "../pages/Profile";
import Register from "../pages/Register";
import Wishlist from "../pages/Wishlist";
import Shop from "../components/Shop/ShopPage";

const AppRoutes = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="shop" element={<Shop />} />
      <Route path="shop/:productId" element={<ProductDetail />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />
      <Route path="activate/:uid/:token" element={<ActivateAccount />} />
      <Route path="*" element={<NotFound />} />
    </Route>
    <Route
      path="dashboard"
      element={
        <PrivateRoute>
          <DashboardLayout />
        </PrivateRoute>
      }
    >
      <Route index element={<Dashboard />} />
      <Route path="profile" element={<Profile />} />
      <Route path="cart" element={<Cart />} />
      <Route path="wishlist" element={<Wishlist />} />
      <Route path="checkout" element={<Checkout />} />
      <Route path="orders" element={<Orders />} />
      <Route element={<StaffRoute />}>
        <Route path="products" element={<ManageProducts />} />
        <Route path="products/new" element={<ProductEditor />} />
        <Route path="products/:productId" element={<ProductEditor />} />
      </Route>
    </Route>
  </Routes>
);

export default AppRoutes;
