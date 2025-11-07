// src/components/AnnotatorNavbar.js
import { useNavigate } from "react-router-dom";
import { logout } from "../auth/auth";

const AnnotatorNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // Clear token
    navigate("/"); // Redirect to home page
  };

  return (
    <nav style={{
      backgroundColor: "#2c3e50",
      padding: "15px 20px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
    }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <a 
          href="/annotator/dashboard" 
          style={{
            color: "white",
            textDecoration: "none",
            fontSize: "1.5rem",
            fontWeight: "bold",
            marginRight: "30px"
          }}
        >
          Annotator Panel
        </a>
        <div style={{ display: "flex", gap: "20px" }}>
          <a 
            href="/annotator/dashboard" 
            style={{
              color: "white",
              textDecoration: "none",
              padding: "5px 10px",
              borderRadius: "4px",
              transition: "background-color 0.3s"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "#34495e"}
            onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
          >
            Dashboard
          </a>
          <a 
            href="/annotator/assignments" 
            style={{
              color: "white",
              textDecoration: "none",
              padding: "5px 10px",
              borderRadius: "4px",
              transition: "background-color 0.3s"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "#34495e"}
            onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
          >
            My Assignments
          </a>
          <a 
            href="/annotator/profile" 
            style={{
              color: "white",
              textDecoration: "none",
              padding: "5px 10px",
              borderRadius: "4px",
              transition: "background-color 0.3s"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "#34495e"}
            onMouseOut={(e) => e.target.style.backgroundColor = "transparent"}
          >
            Profile
          </a>
        </div>
      </div>
      <div>
        <button
          onClick={handleLogout}
          style={{
            color: "white",
            textDecoration: "none",
            padding: "5px 10px",
            borderRadius: "4px",
            backgroundColor: "#e74c3c",
            border: "none",
            cursor: "pointer",
            transition: "background-color 0.3s"
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = "#c0392b"}
          onMouseOut={(e) => e.target.style.backgroundColor = "#e74c3c"}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default AnnotatorNavbar;