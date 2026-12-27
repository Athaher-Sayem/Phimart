import { Outlet } from "react-router";
import Footer from "./Footer";
import Navbar from "./Navbar";

const MainLayout = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default MainLayout;
