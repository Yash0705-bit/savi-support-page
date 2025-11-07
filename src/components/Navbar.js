// src/components/Navbar.js
import { useNavigate } from "react-router-dom";
import { logout } from "../auth/auth";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { FiSun, FiMoon } from "react-icons/fi";

const Navbar = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useContext(ThemeContext);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navLinkStyle = {
    color: "white",
    textDecoration: "none",
    padding: "5px 10px",
    borderRadius: "4px",
    transition: "background-color 0.3s",
  };

  return (
    <nav
      style={{
        backgroundColor: theme === "light" ? "#2c3e50" : "#0f172a",
        padding: "15px 20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        color: "white",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      {/* Left Section */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <a
          href="/admin"
          style={{
            color: "white",
            textDecoration: "none",
            fontSize: "1.5rem",
            fontWeight: "bold",
            marginRight: "30px",
          }}
        >
          Admin Panel
        </a>

        <div style={{ display: "flex", gap: "20px" }}>
          <a
            href="/admin/projects"
            style={navLinkStyle}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#34495e")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "transparent")}
          >
            Projects
          </a>
          <a
            href="/admin/users"
            style={navLinkStyle}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#34495e")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "transparent")}
          >
            Users
          </a>
          <a
            href="/admin/assignments"
            style={navLinkStyle}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#34495e")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "transparent")}
          >
            Assignments
          </a>
        </div>
      </div>

      {/* Right Section */}
      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        {/* 🌙 / ☀️ Theme Toggle */}
        <button
          onClick={toggleTheme}
          style={{
            background: "none",
            border: "none",
            fontSize: "1.5rem",
            cursor: "pointer",
            color: "white",
            transition: "transform 0.2s ease",
          }}
          onMouseOver={(e) => (e.target.style.transform = "scale(1.2)")}
          onMouseOut={(e) => (e.target.style.transform = "scale(1.0)")}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <FiMoon /> : <FiSun />}
        </button>

        {/* 🚪 Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            color: "white",
            padding: "5px 10px",
            borderRadius: "4px",
            backgroundColor: "#e74c3c",
            border: "none",
            cursor: "pointer",
            transition: "background-color 0.3s",
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = "#c0392b")}
          onMouseOut={(e) => (e.target.style.backgroundColor = "#e74c3c")}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
