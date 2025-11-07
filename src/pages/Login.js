import { useState } from "react";
import axios from "../api/axiosInstance";
import { useNavigate, Link } from "react-router-dom";
import { getAuthUser } from "../auth/auth";
import { Alert } from "react-bootstrap";
import login from '../assets/images/login.jpg'

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // In Login.js, modify the handleLogin function
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await axios.post("/auth/login", { email, password });
      if (!res.data.access_token) throw new Error("No access token received");
      localStorage.setItem("token", res.data.access_token);
      const userData = getAuthUser();
      if (!userData?.role) throw new Error("No role assigned in token");

      // For annotators, redirect to choice page
      if (userData.role === 'annotator') {
        navigate('/annotator-choice');
      } else {
        const roleRedirects = {
          admin: "/admin",
          reviewer: "/reviewer",
          dictionary_validator: "/dictionaryValidator",
        };
        navigate(roleRedirects[userData.role]);
      }
    } catch (err) {
      // Error handling remains the same
    } finally {
      setIsLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #f6f9fc 0%, #e8f0fe 100%)",
      padding: "2rem",
    },
    card: {
      display: "flex",
      width: "900px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
      borderRadius: "16px",
      overflow: "hidden",
      background: "#fff",
    },
    leftPanel: {
      flex: 1,
      background: "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)",
      color: "white",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      padding: "2rem",
      position: "relative",
    },
    formWrapper: {
      flex: 1,
      padding: "3rem",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    },
    heading: {
      color: "#2c3e50",
      marginBottom: "1.5rem",
      textAlign: "center",
      fontWeight: "700",
      fontSize: "1.8rem",
    },
    input: {
      width: "100%",
      padding: "0.75rem 1rem",
      marginBottom: "1rem",
      border: "1px solid #e2e8f0",
      borderRadius: "8px",
      fontSize: "1rem",
    },
    button: {
      width: "100%",
      padding: "0.75rem",
      backgroundColor: "#4299e1",
      color: "white",
      border: "none",
      borderRadius: "8px",
      fontSize: "1rem",
      cursor: "pointer",
      marginBottom: "1rem",
    },
    footerText: {
      textAlign: "center",
      marginTop: "1.5rem",
      color: "#718096",
      fontSize: "0.95rem",
    },
    link: {
      color: "#4299e1",
      textDecoration: "none",
      fontWeight: "600",
    },
    alert: {
      borderRadius: "8px",
      marginBottom: "1.5rem",
    },
    // New styles for the image
    imageContainer: {
      width: "100%",
      maxWidth: "300px",
      marginTop: "2rem",
      display: "flex",
      justifyContent: "center",
      alignItems: "center"
    },
    loginImage: {
      width: "100%",
      height: "auto",
      borderRadius: "8px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
    },
    leftPanelContent: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      zIndex: 1
    },
    leftPanelTitle: {
      fontSize: "1.8rem",
      fontWeight: "700",
      marginBottom: "1rem"
    },
    leftPanelText: {
      fontSize: "1rem",
      marginBottom: "1.5rem",
      opacity: 0.9
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Left panel */}
        <div style={styles.leftPanel}>
          <div style={styles.leftPanelContent}>
            <h2 style={styles.leftPanelTitle}>Welcome Back!</h2>
            <p style={styles.leftPanelText}>Log in to continue your journey.</p>
            <div style={styles.imageContainer}>
              <img
                src={login}
                alt="Login Illustration"
                style={styles.loginImage}
              />
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div style={styles.formWrapper}>
          <h2 style={styles.heading}>Login</h2>
          {error && (
            <Alert variant="danger" style={styles.alert}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleLogin}>
            <input
              style={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
            />
            <input
              style={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
            <button style={styles.button} type="submit" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div style={styles.footerText}>
            Don't have an account?{" "}
            <Link to="/register" style={styles.link}>
              Register here
            </Link>
          </div>
          <div style={{ textAlign: "center", marginTop: "0.5rem" }}>
            <Link to="/forgot-password" style={styles.link}>
              Forgot password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;