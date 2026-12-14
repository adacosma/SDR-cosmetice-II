import { NavLink } from "react-router-dom";

export default function Header() {
  return (
      <header className="site-header">
        <NavLink to="/" className="brand-mark">
          <span className="brand-icon">s.</span>
          <span>
          skinmatch
          <small>skincare, made personal</small>
        </span>
        </NavLink>

        <nav>
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink to="/profile">Profil</NavLink>
        </nav>

        <NavLink className="header-cta" to="/login">
          Contul meu <span>↗</span>
        </NavLink>
      </header>
  );
}