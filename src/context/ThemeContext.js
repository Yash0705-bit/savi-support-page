// src/context/ThemeContext.js
import { createContext, useState, useEffect } from "react";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "light" ? "dark" : "light"));
  };

  // shared palette
  const palette = theme === "light"
    ? {
        background: "#f8fafc",
        card: "#ffffff",
        text: "#1e293b",
        subtext: "#64748b",
        border: "#e2e8f0",
        primary: "#6366f1",
        hoverPrimary: "#4f46e5",
      }
    : {
        background: "#0f172a",
        card: "#1e293b",
        text: "#f1f5f9",
        subtext: "#94a3b8",
        border: "#334155",
        primary: "#6366f1",
        hoverPrimary: "#4f46e5",
      };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, palette }}>
      {children}
    </ThemeContext.Provider>
  );
};
