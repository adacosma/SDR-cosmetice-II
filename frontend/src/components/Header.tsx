import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

function isAuthenticated(): boolean {
    return Boolean(
        localStorage.getItem("skinmatch_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("skinmatch_user_id")
    );
}

export default function Header() {
    const location = useLocation();
    const navigate = useNavigate();
    const [loggedIn, setLoggedIn] = useState<boolean>(() => isAuthenticated());
    const [hoverLogout, setHoverLogout] = useState(false);

    useEffect(() => {
        setLoggedIn(isAuthenticated());
    }, [location.pathname]);

    if (location.pathname === "/login" || location.pathname === "/register") {
        return null;
    }

    const handleLogout = () => {
        localStorage.removeItem("skinmatch_token");
        localStorage.removeItem("token");
        localStorage.removeItem("skinmatch_user_id");
        localStorage.removeItem("skinmatch_username");
        setLoggedIn(false);
        navigate("/login");
    };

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

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <NavLink className="header-cta" to="/profile">
                    My profile
                </NavLink>

                {loggedIn && (
                    <button
                        type="button"
                        className="header-cta"
                        onClick={handleLogout}
                        onMouseEnter={() => setHoverLogout(true)}
                        onMouseLeave={() => setHoverLogout(false)}
                        style={{
                            backgroundColor: hoverLogout ? "#591829" : "#722036",
                            color: "#fdfaf8",
                            borderColor: hoverLogout ? "#591829" : "#722036",
                            cursor: "pointer",
                            transition: "background-color 0.2s ease, border-color 0.2s ease",
                        }}
                    >
                        Log out
                    </button>
                )}
            </div>
        </header>
    );
}