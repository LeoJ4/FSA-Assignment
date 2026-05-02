import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaShieldAlt,
  FaHome,
  FaPlusCircle,
  FaListAlt,
  FaUserShield,
  FaSignOutAlt,
  FaBars,
  FaUserEdit,
} from "react-icons/fa";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [collapsed, setCollapsed] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setCollapsed(mobile);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const closeMobileMenu = () => {
    if (isMobile) {
      setCollapsed(true);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const dashboardPath =
    user.role === "admin" ? "/admin-dashboard" : "/dashboard";

  const isActive = (path) => {
    if (path === "/admin") {
      return (
        location.pathname === "/admin" ||
        location.pathname.startsWith("/complaints/")
      );
    }

    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">
            <FaShieldAlt />
          </div>

      {(!collapsed || isMobile) && (
  <div className="brand-text">
    <h2>AI Tracker</h2>
    <p>
      {user.role === "admin"
        ? "Administrator"
        : `User : ${user.name?.trim().split(" ")[0] || "User"}`}
    </p>
  </div>
)}
        </div>

        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Open Menu" : "Close Menu"}
        >
          <FaBars />
        </button>
      </div>

    

      <nav className="nav-links">
        <Link
          className={isActive(dashboardPath) ? "active" : ""}
          to={dashboardPath}
          title="Dashboard"
          onClick={closeMobileMenu}
        >
          <FaHome />
          {!collapsed && <span>Dashboard</span>}
        </Link>

        <Link
          className={isActive("/profile") ? "active" : ""}
          to="/profile"
          title="Edit Profile"
          onClick={closeMobileMenu}
        >
          <FaUserEdit />
          {!collapsed && <span>Edit Profile</span>}
        </Link>

        {user.role !== "admin" && (
          <>
            <Link
              className={isActive("/submit-complaint") ? "active" : ""}
              to="/submit-complaint"
              title="Submit Complaint"
              onClick={closeMobileMenu}
            >
              <FaPlusCircle />
              {!collapsed && <span>Submit Complaint</span>}
            </Link>

            <Link
              className={isActive("/my-complaints") ? "active" : ""}
              to="/my-complaints"
              title="My Complaints"
              onClick={closeMobileMenu}
            >
              <FaListAlt />
              {!collapsed && <span>My Complaints</span>}
            </Link>
          </>
        )}

        {user.role === "admin" && (
          <Link
            className={isActive("/admin") ? "active" : ""}
            to="/admin"
            title="Complaints"
            onClick={closeMobileMenu}
          >
            <FaUserShield />
            {!collapsed && <span>Complaints</span>}
          </Link>
        )}
      </nav>

      <button className="logout-btn" onClick={logout} title="Logout">
        <FaSignOutAlt />
        {!collapsed && <span>Logout</span>}
      </button>
    </aside>
  );
}