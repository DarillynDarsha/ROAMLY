import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Compass,
  MapPin,
  Package,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./AdminLayout.css";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    logout();
    closeSidebar();
    navigate("/");
  };

  const navClass = ({ isActive }) =>
    `admin-nav-item ${isActive ? "active" : ""}`;

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Compass size={23} />
          </div>

          <div className="admin-brand-text">
            <h2>
              ROAM<span>LY.</span>
            </h2>
            <p>ADMINISTRATION</p>
          </div>

          <button
            type="button"
            className="admin-mobile-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-label">
          WORKSPACE
        </div>

        <nav className="admin-sidebar-nav">
          <NavLink
            to="/admin/dashboard"
            end
            className={navClass}
            onClick={closeSidebar}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/bookings"
            className={navClass}
            onClick={closeSidebar}
          >
            <CalendarDays size={19} />
            <span>Bookings</span>
          </NavLink>

          <NavLink
            to="/admin/customers"
            className={navClass}
            onClick={closeSidebar}
          >
            <Users size={19} />
            <span>Customers</span>
          </NavLink>

          <NavLink
            to="/admin/destinations"
            className={navClass}
            onClick={closeSidebar}
          >
            <MapPin size={19} />
            <span>Destinations</span>
          </NavLink>

          <NavLink
            to="/admin/packages"
            className={navClass}
            onClick={closeSidebar}
          >
            <Package size={19} />
            <span>Packages</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-bottom">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="admin-nav-item admin-view-website"
          >
            <ExternalLink size={18} />
            <span>View Website</span>
          </a>

          <div className="admin-sidebar-user">
            <div className="admin-user-avatar">
              <ShieldCheck size={19} />
            </div>

            <div className="admin-user-info">
              <strong>
                {user?.firstName || "Administrator"}
              </strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <header className="admin-topbar">
        <button
          type="button"
          className="admin-mobile-menu"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open admin menu"
        >
          <Menu size={23} />
        </button>

        <div className="admin-topbar-title">
          <span>ROAMLY</span>
          <strong>Admin Workspace</strong>
        </div>

        <div className="admin-topbar-right">
          <div className="admin-topbar-status">
            <span />
            Admin Access
          </div>
        </div>
      </header>

      <main className="admin-layout-main">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
