import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  ArrowUpRight,
  Compass,
  LogOut,
  UserRound,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "../../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen((previous) => !previous);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        closeMenu();
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-container">

        {/* BRAND */}
        <Link
          to="/"
          className="navbar-logo"
          onClick={closeMenu}
          aria-label="ROAMLY Home"
        >
          <span className="logo-icon">
            <Compass size={25} strokeWidth={1.7} />
          </span>

          <span className="logo-text">
            ROAM<span>LY.</span>
          </span>
        </Link>

        {/* NAVIGATION LINKS */}
        <nav
          id="primary-navigation"
          className={`nav-links ${menuOpen ? "active" : ""}`}
          aria-label="Main navigation"
        >
          <Link to="/" onClick={closeMenu}>
            Home
          </Link>

          <Link to="/destinations" onClick={closeMenu}>
            Destinations
          </Link>

          <Link to="/packages" onClick={closeMenu}>
            Packages
          </Link>

          <Link to="/about" onClick={closeMenu}>
            About
          </Link>

          <Link to="/contact" onClick={closeMenu}>
            Contact
          </Link>

          {/* MOBILE ACTIONS */}
          <div className="mobile-login">

            {isAuthenticated ? (
              <>
                <Link
                  to={isAdmin ? "/admin/dashboard" : "/my-bookings"}
                  className="primary-btn"
                  onClick={closeMenu}
                >
                  {isAdmin ? "Dashboard" : "My Bookings"}
                  <ArrowUpRight size={16} />
                </Link>

                <button
                  type="button"
                  className="nav-logout mobile-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="primary-btn"
                onClick={closeMenu}
              >
                Login
                <ArrowUpRight size={16} />
              </Link>
            )}

          </div>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="navbar-actions">

          {isAuthenticated ? (
            <>
              <span className="nav-login nav-user">
                <UserRound size={16} />
                {user?.firstName || "Customer"}
              </span>

              <Link
                to={isAdmin ? "/admin/dashboard" : "/my-bookings"}
                className="nav-explore"
                onClick={closeMenu}
              >
                {isAdmin ? "Dashboard" : "My Bookings"}
                <ArrowUpRight size={16} />
              </Link>

              <button
                type="button"
                className="nav-logout"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>

              <Link
                to="/destinations"
                className="nav-explore"
                onClick={closeMenu}
              >
                Explore Trips
                <ArrowUpRight size={16} />
              </Link>
            </>
          )}

        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className={`mobile-menu-btn ${menuOpen ? "open" : ""}`}
          onClick={toggleMenu}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          {menuOpen ? (
            <X size={25} strokeWidth={1.8} />
          ) : (
            <Menu size={25} strokeWidth={1.8} />
          )}
        </button>

      </div>
    </header>
  );
}

export default Navbar;
