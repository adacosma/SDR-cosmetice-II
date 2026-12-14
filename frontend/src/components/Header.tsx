
import { NavLink, useLocation } from "react-router-dom";

export default function Header() {
  const location = useLocation();

  if (location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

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
        <NavLink to="/recommendations">Recommendations</NavLink>
        <NavLink to="/catalog">All products</NavLink>
      </nav>

      <NavLink className="header-cta" to="/profile">
        My profile
      </NavLink>
    </header>
  );
}
