import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../auth/auth";
import AnnotatorNavbar from "../../components/AnnotatorNavbar";

const styles = {
  container: {
    padding: "2rem",
    maxWidth: "800px",
    margin: "2rem auto",
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.1)"
  },
  title: {
    fontSize: "1.8rem",
    fontWeight: "700",
    marginBottom: "1rem",
    color: "#1e293b"
  },
  field: {
    marginBottom: "1.25rem"
  },
  label: {
    display: "block",
    fontWeight: "600",
    color: "#64748b",
    marginBottom: "0.35rem"
  },
  input: {
    width: "100%",
    padding: "0.75rem",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "1rem"
  },
  button: {
    marginTop: "1.5rem",
    padding: "0.75rem 1.5rem",
    backgroundColor: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "500"
  }
};

const ProfilePage = () => {
  const { token } = useAuth(); // Get logged-in user's token

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    role: "",
    languages: [],
    organization: "",
    status: ""
  });

  const [loading, setLoading] = useState(true);

  // Fetch annotator profile when component mounts
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/annotator/profile", // Backend endpoint
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = response.data;

        setProfile({
          name: data.name || "",
          email: data.email || "",
          role: data.role || "",
          languages: data.languages || [],
          organization: data.organization || "",
          status: data.status || ""
        });
      } catch (error) {
        console.error("Error fetching profile:", error);
        alert("Failed to fetch profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: name === "languages" ? value.split(",").map((l) => l.trim()) : value
    }));
  };

  const handleSave = async () => {
    try {
      await axios.put(
        "http://localhost:5000/api/annotator/profile",
        profile,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Failed to update profile.");
    }
  };

  if (loading) return <div>Loading profile...</div>;

  return (
    <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      <AnnotatorNavbar />
      <div style={styles.container}>
        <h1 style={styles.title}>My Profile</h1>

        <div style={styles.field}>
          <label style={styles.label}>Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Email</label>
          <input
            type="email"
            name="email"
            value={profile.email}
            disabled
            style={{ ...styles.input, backgroundColor: "#f1f5f9" }}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Role</label>
          <input
            type="text"
            name="role"
            value={profile.role}
            disabled
            style={{ ...styles.input, backgroundColor: "#f1f5f9" }}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Languages</label>
          <input
            type="text"
            name="languages"
            value={profile.languages.join(", ")}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Organization</label>
          <input
            type="text"
            name="organization"
            value={profile.organization}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Status</label>
          <input
            type="text"
            name="status"
            value={profile.status}
            disabled
            style={{ ...styles.input, backgroundColor: "#f1f5f9" }}
          />
        </div>

        <button style={styles.button} onClick={handleSave}>
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;