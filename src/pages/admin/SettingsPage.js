import { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import axios from "axios";

const SettingsPage = () => {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    organization: "",
    password: ""
  });
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch current profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/api/admin/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(response.data);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");
    setIsSubmitting(true);

    if (!profile.name || !profile.email || !profile.organization) {
      setStatus("⚠️ Please fill in all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.put("http://localhost:5000/api/admin/profile", profile, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatus("✅ Profile updated successfully!");
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to update profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div
        style={{
          maxWidth: "700px",
          margin: "2rem auto",
          padding: "2rem",
          background: "#f9f9f9",
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.08)"
        }}
      >
        <h1 style={{ fontSize: "2rem", marginBottom: "1.5rem", color: "#333" }}>
          ⚙️ Settings
        </h1>

        <form onSubmit={handleSubmit}>
          {["name", "email", "organization", "password"].map((field, i) => (
            <div key={i} style={{ marginBottom: "1.2rem" }}>
              <label
                htmlFor={field}
                style={{ display: "block", marginBottom: "0.4rem", fontWeight: "500" }}
              >
                {field === "password"
                  ? "Password (leave blank to keep current)"
                  : field.charAt(0).toUpperCase() + field.slice(1)}
              </label>
              <input
                type={field === "password" ? "password" : "text"}
                id={field}
                name={field}
                value={profile[field]}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "0.6rem",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  fontSize: "1rem"
                }}
              />
            </div>
          ))}

          <button
            type="submit"
            style={{
              padding: "0.7rem 1.5rem",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "1rem",
              cursor: "pointer"
            }}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Updating..." : "Update Profile"}
          </button>
        </form>

        {status && (
          <p
            style={{
              marginTop: "1.5rem",
              fontWeight: "500",
              color: status.includes("successfully") ? "green" : "red"
            }}
          >
            {status}
          </p>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
