import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { Alert } from 'react-bootstrap';
import signup from '../assets/images/signup.jpg'

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    password: '',
    confirmPassword: '',
    languages: ['hindi']
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.organization.trim()) {
      newErrors.organization = 'Organization is required';
    }
    
    if (!formData.languages || formData.languages.length === 0) {
      newErrors.languages = 'At least one language is required';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await axiosInstance.post('/admin/register', {
      name: formData.name,
      email: formData.email,
      organization: formData.organization,
      password: formData.password,
      languages: formData.languages   // ✅ Add this
      });

      
      setRegistrationSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (error) {
      console.error('Registration error:', error);
      if (error.response) {
        if (error.response.status === 409) {
          setErrors({ ...errors, email: 'Email already exists' });
        } else {
          setServerError(error.response.data.msg || 'Registration failed');
        }
      } else {
        setServerError('Network error. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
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
    errorText: {
      color: "#e53e3e",
      fontSize: "0.85rem",
      marginTop: "0.25rem",
      fontWeight: "500"
    },
    checkboxContainer: {
      display: "flex",
      flexWrap: "wrap",
      gap: "10px",
      marginBottom: "1rem"
    },
    checkboxLabel: {
      display: "flex",
      alignItems: "center",
      fontSize: "0.95rem"
    },
    checkbox: {
      marginRight: "5px"
    },
    radioContainer: {
      display: "flex",
      gap: "20px",
      marginBottom: "1rem"
    },
    radioLabel: {
      display: "flex",
      alignItems: "center",
      fontSize: "0.95rem",
      cursor: "pointer"
    },
    radio: {
      marginRight: "8px",
      cursor: "pointer"
    },
    sectionTitle: {
      marginBottom: "0.5rem",
      fontSize: "0.95rem",
      fontWeight: "600",
      color: "#4a5568"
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
    signupImage: {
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

  if (registrationSuccess) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.leftPanel}>
            <div style={styles.leftPanelContent}>
              <h2 style={styles.leftPanelTitle}>Welcome Aboard!</h2>
              <p style={styles.leftPanelText}>Your registration is being processed.</p>
              <div style={styles.imageContainer}>
                <img
                  src={signup}
                  alt="Registration Success"
                  style={styles.signupImage}
                />
              </div>
            </div>
          </div>
          <div style={styles.formWrapper}>
            <div style={{ textAlign: 'center' }}>
              <h3>Registration Submitted</h3>
              <p>Your registration request has been received.</p>
              <p>An administrator will review your application and notify you once your account is approved.</p>
              <p>You'll be redirected to the login page shortly...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Left panel */}
        <div style={styles.leftPanel}>
          <div style={styles.leftPanelContent}>
            <h2 style={styles.leftPanelTitle}>Join Us!</h2>
            <p style={styles.leftPanelText}>Create an account to get started.</p>
            <div style={styles.imageContainer}>
              <img
                src={signup}
                alt="Sign Up Illustration"
                style={styles.signupImage}
              />
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div style={styles.formWrapper}>
          <h2 style={styles.heading}>Register</h2>
          
          {serverError && (
            <Alert variant="danger" style={styles.alert}>
              {serverError}
            </Alert>
          )}
          
          <form onSubmit={handleSubmit}>
            <input
              style={styles.input}
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Full Name"
              required
            />
            {errors.name && <div style={styles.errorText}>{errors.name}</div>}
            
            <input
              style={styles.input}
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              required
            />
            {errors.email && <div style={styles.errorText}>{errors.email}</div>}
            
            <div>
              <p style={styles.sectionTitle}>Organization</p>
              <div style={styles.radioContainer}>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="organization"
                    value="IIITH"
                    checked={formData.organization === "IIITH"}
                    onChange={handleChange}
                    style={styles.radio}
                  />
                  IIITH
                </label>
                <label style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="organization"
                    value="IITBHU"
                    checked={formData.organization === "IITBHU"}
                    onChange={handleChange}
                    style={styles.radio}
                  />
                  IITBHU
                </label>
              </div>
              {errors.organization && <div style={styles.errorText}>{errors.organization}</div>}
            </div>
            
            <div>
              <p style={styles.sectionTitle}>Languages (select at least one):</p>
              <div style={styles.checkboxContainer}>
                {['hindi', 'english', 'sanskrit', 'marathi', 'bengali'].map(lang => (
                  <label key={lang} style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      style={styles.checkbox}
                      checked={formData.languages.includes(lang)}
                      onChange={(e) => {
                        const updatedLanguages = e.target.checked
                          ? [...formData.languages, lang]
                          : formData.languages.filter(l => l !== lang);
                        setFormData({ ...formData, languages: updatedLanguages });
                      }}
                    />
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </label>
                ))}
              </div>
              {errors.languages && <div style={styles.errorText}>{errors.languages}</div>}
            </div>
            
            <input
              style={styles.input}
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password (min 6 characters)"
              required
              minLength="6"
            />
            {errors.password && <div style={styles.errorText}>{errors.password}</div>}
            
            <input
              style={styles.input}
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              required
            />
            {errors.confirmPassword && <div style={styles.errorText}>{errors.confirmPassword}</div>}
            
            <button 
              style={styles.button} 
              type="submit" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Registering..." : "Register"}
            </button>
          </form>

          <div style={styles.footerText}>
            Already have an account?{" "}
            <Link to="/login" style={styles.link}>
              Login here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;