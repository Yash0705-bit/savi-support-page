import { useState } from "react";
import Navbar from "../../components/Navbar";
import { FiSend, FiMail, FiPhone } from "react-icons/fi";
import { motion } from "framer-motion";

const HelpSupport = () => {
  const [form, setForm] = useState({
    subject: "",
    message: ""
  });
  const [status, setStatus] = useState(""); // For success/error messages

  const styles = {
    container: {
      padding: "2rem",
      maxWidth: "1200px",
      margin: "0 auto",
      minHeight: "100vh",
      backgroundColor: "transparent",
      boxSizing: "border-box",
    },
    contentGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "2rem",
      marginTop: "2rem",
      '@media (max-width: 768px)': {
        gridTemplateColumns: "1fr",
      },
    },
    card: {
      backgroundColor: "#ffffff",
      borderRadius: "20px",
      padding: "2.5rem",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
      "&:hover": {
        transform: "translateY(-5px)",
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      },
    },
    header: {
      textAlign: "center",
      marginBottom: "2rem",
      padding: "3rem 2rem",
      background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
      borderRadius: "24px",
      color: "white",
      position: "relative",
      overflow: "hidden",
      "&::before": {
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 70%)",
      },
    },
    title: {
      fontSize: "3rem",
      fontWeight: "800",
      marginBottom: "1rem",
      color: "white",
      textShadow: "0 2px 4px rgba(0,0,0,0.1)",
    },
    subtitle: {
      fontSize: "1.25rem",
      color: "rgba(255,255,255,0.9)",
      maxWidth: "600px",
      margin: "0 auto",
      lineHeight: "1.6",
    },
    formGroup: {
      marginBottom: "2rem",
      transition: "all 0.3s ease",
    },
    label: {
      display: "block",
      marginBottom: "0.75rem",
      fontWeight: "600",
      color: "#4f46e5",
      fontSize: "0.95rem",
      letterSpacing: "0.5px",
      textTransform: "uppercase",
    },
    faqSection: {
      backgroundColor: "#ffffff",
      borderRadius: "20px",
      padding: "2.5rem",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    },
    faqItem: {
      borderBottom: "1px solid #e5e7eb",
      padding: "1.5rem 0",
      "&:last-child": {
        borderBottom: "none",
      },
    },
    faqQuestion: {
      fontSize: "1.1rem",
      fontWeight: "600",
      color: "#1f2937",
      marginBottom: "0.75rem",
    },
    faqAnswer: {
      color: "#6b7280",
      lineHeight: "1.6",
    },
    contactMethods: {
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: "1.5rem",
      marginBottom: "2rem",
    },
    contactMethod: {
      padding: "1.5rem",
      borderRadius: "12px",
      backgroundColor: "#f8fafc",
      textAlign: "center",
      transition: "all 0.3s ease",
      "&:hover": {
        backgroundColor: "#f1f5f9",
        transform: "translateY(-2px)",
      },
    },
    input: {
      width: "100%",
      padding: "1rem",
      border: "2px solid #e5e7eb",
      borderRadius: "12px",
      fontSize: "1rem",
      transition: "all 0.3s ease",
      backgroundColor: "#f8fafc",
      outline: "none",
      "&:focus": {
        borderColor: "#6366f1",
        boxShadow: "0 0 0 3px rgba(99, 102, 241, 0.1)",
      },
    },
    textarea: {
      width: "100%",
      padding: "1rem",
      border: "2px solid #e5e7eb",
      borderRadius: "12px",
      fontSize: "1rem",
      minHeight: "200px",
      resize: "vertical",
      transition: "all 0.3s ease",
      backgroundColor: "#f8fafc",
      outline: "none",
      "&:focus": {
        borderColor: "#6366f1",
        boxShadow: "0 0 0 3px rgba(99, 102, 241, 0.1)",
      },
    },
    button: {
      padding: "1rem 2rem",
      backgroundColor: "#4f46e5",
      color: "white",
      border: "none",
      borderRadius: "12px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "0.75rem",
      fontSize: "1rem",
      fontWeight: "600",
      transition: "all 0.3s ease",
      "&:hover": {
        backgroundColor: "#4338ca",
        transform: "translateY(-2px)",
        boxShadow: "0 4px 12px rgba(79, 70, 229, 0.2)",
      },
    },
    status: {
      marginTop: "1.5rem",
      fontSize: "1rem",
      padding: "1rem",
      borderRadius: "8px",
      textAlign: "center",
      backgroundColor: status.includes("success") ? "#ecfdf5" : "#fef2f2",
      color: status.includes("success") ? "#059669" : "#dc2626",
      border: `1px solid ${status.includes("success") ? "#a7f3d0" : "#fecaca"}`,
    },
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!form.subject || !form.message) {
      setStatus("Please fill in all fields");
      return;
    }

    try {
      // Replace with actual API call if needed
      console.log("Help & Support form submitted:", form);
      setStatus("Your message has been sent successfully!");
      setForm({ subject: "", message: "" });
    } catch (error) {
      console.error(error);
      setStatus("Failed to send your message. Please try again.");
    }
  };

  const faqItems = [
    {
      question: "How do I get started?",
      answer: "Begin by exploring our comprehensive documentation and guides. If you need personalized assistance, feel free to reach out through the contact form."
    },
    {
      question: "What are the system requirements?",
      answer: "Our platform is web-based and works best with modern browsers like Chrome, Firefox, or Edge. Make sure you have a stable internet connection."
    },
    {
      question: "How can I report a technical issue?",
      answer: "Use the contact form below to report any technical issues. Please provide as much detail as possible, including steps to reproduce the problem."
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{ backgroundColor: "#f8fafc", minHeight: "100vh", padding: "1rem" }}
    >
      <Navbar />
      <div style={styles.container}>
        <motion.div 
          style={styles.header}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <h1 style={styles.title}>Help & Support Center</h1>
          <p style={styles.subtitle}>
            We're here to help! Find answers in our FAQ or reach out to our support team.
          </p>
        </motion.div>
        
        <div style={styles.contentGrid}>
          <motion.div 
            style={styles.faqSection}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "2rem", color: "#1f2937" }}>
              Frequently Asked Questions
            </h2>
            {faqItems.map((item, index) => (
              <motion.div 
                key={index}
                style={styles.faqItem}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <h3 style={styles.faqQuestion}>{item.question}</h3>
                <p style={styles.faqAnswer}>{item.answer}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div 
            style={styles.card}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "2rem", color: "#1f2937" }}>
              Contact Support
            </h2>

            <div style={styles.contactMethods}>
              <div style={styles.contactMethod}>
                <FiMail size={24} style={{ marginBottom: "1rem", color: "#4f46e5" }} />
                <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "#1f2937" }}>Email Support</h3>
                <p style={{ color: "#6b7280", marginTop: "0.5rem" }}>24/7 Response</p>
              </div>
              <div style={styles.contactMethod}>
                <FiPhone size={24} style={{ marginBottom: "1rem", color: "#4f46e5" }} />
                <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "#1f2937" }}>Phone Support</h3>
                <p style={{ color: "#6b7280", marginTop: "0.5rem" }}>Mon-Fri, 9-5</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <motion.div 
                style={styles.formGroup}
                whileHover={{ scale: 1.01 }}
              >
                <label style={styles.label} htmlFor="subject">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Enter subject"
                />
              </motion.div>

              <motion.div
                style={styles.formGroup}
                whileHover={{ scale: 1.01 }}
              >
                <label style={styles.label} htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  style={styles.textarea}
                  placeholder="Enter your message"
                />
              </motion.div>

              <motion.button 
                type="submit" 
                style={styles.button}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiSend /> Send Message
              </motion.button>

              {status && (
                <motion.div 
                  style={styles.status}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {status}
                </motion.div>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default HelpSupport;
