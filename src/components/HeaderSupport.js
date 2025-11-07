// src/components/HeaderSupport.js
import React from "react";
import { useNavigate } from "react-router-dom";
import "./HeaderSupport.css";

const HeaderSupport = () => {
  const navigate = useNavigate();
  return (
    <header className="support-header">
      <div className="header-top">
        {/* <img src="/assets/savilogo.png" alt="SAVI Logo" className="logo" /> */}
        <button
          className="login-btn"
          onClick={() => navigate('/')}
        >
          Logout
        </button>
      </div>
      <h1>Support & Help Center</h1>
      <p>Report issues, track requests, or get instant help.</p>
    </header>
  );
};

export default HeaderSupport;
