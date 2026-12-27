import { Link } from "react-router";

const Footer = () => (
  <footer className="mt-16 border-t border-base-300">
    <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-4 py-8 text-sm">
      <span>Phimart</span>
      <nav className="flex gap-6" aria-label="Footer">
        <Link to="/shop" className="hover:underline">
          Shop
        </Link>
        <Link to="/about" className="hover:underline">
          About
        </Link>
        <a href="https://github.com/Athaher-Sayem/Phimart" className="hover:underline">
          Source code
        </a>
      </nav>
    </div>
  </footer>
);

export default Footer;
