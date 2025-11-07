import { useState, useEffect } from 'react';
import { Link, useLocation } from "react-router-dom";
import axios from 'axios';
import Navbar from "../../components/Navbar";

import { 
  FiFolder, FiUsers, FiClipboard, FiSettings, 
  FiBarChart2, FiHelpCircle, FiX, FiBell
} from "react-icons/fi";

const AdminDashboard = () => {
  const location = useLocation();

  // -------------------------
  // Theme state + sync with Navbar (localStorage/body.class)
  // -------------------------
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    // initialize theme from localStorage or body class
    const saved = localStorage.getItem("theme") || document.body.className || "light";
    // ensure body class and state are in sync
    document.body.className = saved;
    setTheme(saved);

    // observe body.class changes if Navbar toggles it
    const observer = new MutationObserver(() => {
      const t = localStorage.getItem("theme") || document.body.className || "light";
      setTheme(t);
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);

  // -------------------------
  // Palette (light / dark) — only colors changed, layout unchanged
  // -------------------------
  const palette = theme === "light"
    ? {
        background: "#f8fafc",
        card: "#ffffff",
        text: "#1e293b",
        subtext: "#64748b",
        border: "#e2e8f0",
        primary: "#6366f1",
        hoverPrimary: "#4f46e5",
        danger: "#ef4444",
        inputBg: "#ffffff",
        muted: "#f1f5f9",
        feedbackBg: "#f8fafc",
      }
    : {
        background: "#0f172a",
        card: "#1e293b",
        text: "#f1f5f9",
        subtext: "#94a3b8",
        border: "#334155",
        primary: "#6366f1",
        hoverPrimary: "#4f46e5",
        danger: "#ef4444",
        inputBg: "#0b1220",
        muted: "#081224",
        feedbackBg: "#0f172a",
      };

  // -------------------------
  // Styles (using palette) — design/layout unchanged
  // -------------------------
  const styles = {
    container: {
      padding: '2rem',
      margin: '0 auto',
      minHeight: '100vh',
      backgroundColor: palette.background,
      width: '100%',
      boxSizing: 'border-box'
    },
    header: {
      marginBottom: '3rem',
      textAlign: 'center',
      padding: '2rem 0',
      maxWidth: '1200px',
      marginLeft: 'auto',
      marginRight: 'auto'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      marginBottom: '0.5rem'
    },
    subtitle: {
      fontSize: '1.1rem',
      color: palette.subtext,
      maxWidth: '600px',
      margin: '0 auto',
      lineHeight: '1.6'
    },
    navGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '1.5rem',
      marginTop: '2rem',
      maxWidth: '1200px',
      marginLeft: 'auto',
      marginRight: 'auto'
    },
    navCard: {
      backgroundColor: palette.card,
      borderRadius: '12px',
      padding: '2rem',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      border: `1px solid ${palette.border}`,
      position: 'relative',
      overflow: 'hidden',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      },
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: 'linear-gradient(90deg, #6366f1, #8b5cf6)'
      }
    },
    navIcon: {
      fontSize: '2.5rem',
      marginBottom: '1rem',
      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent'
    },
    navTitle: {
      fontSize: '1.35rem',
      marginBottom: '0.75rem',
      color: palette.text,
      fontWeight: '600'
    },
    navDescription: {
      color: palette.subtext,
      marginBottom: '1.5rem',
      lineHeight: '1.5',
      fontSize: '0.95rem'
    },
    navLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      backgroundColor: palette.primary,
      color: 'white',
      textDecoration: 'none',
      borderRadius: '8px',
      transition: 'all 0.3s ease',
      fontWeight: '500',
      boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.3), 0 2px 4px -1px rgba(99, 102, 241, 0.1)',
      '&:hover': {
        backgroundColor: palette.hoverPrimary,
        transform: 'translateY(-2px)',
        boxShadow: '0 10px 15px -3px rgba(99, 102, 241, 0.4), 0 4px 6px -2px rgba(99, 102, 241, 0.2)'
      }
    },
    statsBar: {
      display: 'flex',
      justifyContent: 'center',
      gap: '1.5rem',
      marginBottom: '3rem',
      flexWrap: 'wrap',
      maxWidth: '1200px',
      marginLeft: 'auto',
      marginRight: 'auto'
    },
    statItem: {
      backgroundColor: palette.card,
      padding: '1.5rem',
      borderRadius: '12px',
      textAlign: 'center',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      minWidth: '180px',
      border: `1px solid ${palette.border}`,
      flex: '1',
      maxWidth: '250px'
    },
    statValue: {
      fontSize: '2rem',
      fontWeight: '700',
      color: palette.primary,
      marginBottom: '0.5rem'
    },
    statLabel: {
      color: palette.subtext,
      fontSize: '0.9rem',
      fontWeight: '500'
    },
    quickActions: {
      marginTop: '3rem',
      padding: '2rem',
      backgroundColor: palette.card,
      borderRadius: '12px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      border: `1px solid ${palette.border}`,
      maxWidth: '1200px',
      marginLeft: 'auto',
      marginRight: 'auto'
    },
    sectionTitle: {
      fontSize: '1.5rem',
      color: palette.text,
      marginBottom: '1.5rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem'
    },
    quickActionsGrid: {
      display: 'flex',
      gap: '1rem',
      justifyContent: 'center',
      flexWrap: 'wrap'
    },
    // Modal styles
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    },
    modalContent: {
      backgroundColor: palette.card,
      borderRadius: '12px',
      padding: '2rem',
      width: '100%',
      maxWidth: '500px',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1.5rem',
      paddingBottom: '1rem',
      borderBottom: `1px solid ${palette.border}`
    },
    modalTitle: {
      fontSize: '1.5rem',
      fontWeight: '600',
      color: palette.text
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '1.5rem',
      cursor: 'pointer',
      color: palette.subtext,
      padding: '0.25rem',
      borderRadius: '4px',
      '&:hover': {
        backgroundColor: palette.muted
      }
    },
    formGroup: {
      marginBottom: '1.5rem'
    },
    label: {
      display: 'block',
      marginBottom: '0.5rem',
      fontWeight: '500',
      color: palette.text
    },
    input: {
      width: '100%',
      padding: '0.75rem',
      border: `1px solid ${palette.border}`,
      borderRadius: '6px',
      fontSize: '1rem',
      background: palette.inputBg,
      color: palette.text,
      '&:focus': {
        outline: 'none',
        borderColor: palette.primary,
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)'
      }
    },
    select: {
      width: '100%',
      padding: '0.75rem',
      border: `1px solid ${palette.border}`,
      borderRadius: '6px',
      fontSize: '1rem',
      backgroundColor: palette.card,
      color: palette.text,
      '&:focus': {
        outline: 'none',
        borderColor: palette.primary,
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)'
      }
    },
    checkboxGroup: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '1rem',
      marginTop: '0.5rem'
    },
    checkboxLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      cursor: 'pointer',
      color: palette.text
    },
    checkbox: {
      width: 'auto'
    },
    submitButton: {
      width: '100%',
      padding: '0.75rem',
      backgroundColor: palette.primary,
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      fontSize: '1rem',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      '&:hover': {
        backgroundColor: palette.hoverPrimary
      }
    },
    errorMessage: {
      color: palette.danger,
      fontSize: '0.875rem',
      marginTop: '0.5rem'
    },
    feedbackItem: {
      padding: '1rem',
      border: `1px solid ${palette.border}`,
      borderRadius: '8px',
      marginBottom: '1rem',
      backgroundColor: palette.feedbackBg
    },
    feedbackHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0.5rem'
    },
    statusBadge: {
      padding: '0.25rem 0.5rem',
      borderRadius: '4px',
      fontSize: '0.75rem',
      fontWeight: '500'
    }
  };

  // Sample stats data
  const [stats, setStats] = useState([
    { value: 0, label: 'Active Projects' },
    { value: 0, label: 'Total Users' },
    { value: 0, label: 'Assignments' },
    { value: 0, label: 'Pending Requests' }
  ]);

  // State for the add user modal
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    organization: '',
    password: '',
    languages: []
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Feedback notification state
  const [pendingFeedbackCount, setPendingFeedbackCount] = useState(0);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [recentFeedback, setRecentFeedback] = useState([]);

  // Language options
  const languageOptions = [
    { value: 'hindi', label: 'Hindi' },
    { value: 'english', label: 'English' },
    { value: 'sanskrit', label: 'Sanskrit' },
    { value: 'marathi', label: 'Marathi' },
    { value: 'bengali', label: 'Bengali' }
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/admin/dashboard_stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const data = response.data;
        setStats([
          { value: data.active_projects, label: 'Active Projects' },
          { value: data.total_users, label: 'Total Users' },
          { value: data.assignments, label: 'Assignments' },
          { value: data.pending_requests, label: 'Pending Requests' }
        ]);
        
        // Fetch feedback stats
        const feedbackResponse = await axios.get('http://localhost:5000/api/admin/feedback_stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const feedbackData = feedbackResponse.data;
        setPendingFeedbackCount(feedbackData.total_feedback_count || 0);
        
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };

    fetchStats();
  }, []);

  const handleAddUser = () => {
    setShowAddUserModal(true);
    setNewUser({
      name: '',
      email: '',
      organization: '',
      password: '',
      languages: []
    });
    setError('');
  };

  const handleCloseModal = () => {
    setShowAddUserModal(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewUser(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLanguageChange = (e) => {
    const { value, checked } = e.target;
    
    setNewUser(prev => {
      if (checked) {
        return {
          ...prev,
          languages: [...prev.languages, value]
        };
      } else {
        return {
          ...prev,
          languages: prev.languages.filter(lang => lang !== value)
        };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Basic validation
    if (!newUser.name || !newUser.email || !newUser.organization || !newUser.password) {
      setError('All fields are required');
      setIsSubmitting(false);
      return;
    }

    if (newUser.languages.length === 0) {
      setError('Please select at least one language');
      setIsSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/admin/register', newUser, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Success - close modal and reset form
      setShowAddUserModal(false);
      setNewUser({
        name: '',
        email: '',
        organization: '',
        password: '',
        languages: []
      });

      // Refresh stats to update user count
      const response = await axios.get('http://localhost:5000/api/admin/dashboard_stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const data = response.data;
      setStats([
        { value: data.active_projects, label: 'Active Projects' },
        { value: data.total_users, label: 'Total Users' },
        { value: data.assignments, label: 'Assignments' },
        { value: data.pending_requests, label: 'Pending Requests' }
      ]);

    } catch (err) {
      console.error('Error adding user:', err);
      setError(err.response?.data?.msg || 'Failed to add user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const viewFeedback = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/organization_feedback', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setRecentFeedback(response.data);
      setShowFeedbackModal(true);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    }
  };

  const headerWithNotification = (
    <div style={styles.header}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        {pendingFeedbackCount > 0 && (
          <button 
            onClick={viewFeedback}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.3)'
            }}
          >
            <FiBell size={18} />
            Feedback ({pendingFeedbackCount})
          </button>
        )}
      </div>
      <p style={styles.subtitle}>Manage all content, users, and assignments from a centralized dashboard</p>
    </div>
  );

  return (
    <div style={{ backgroundColor: palette.background, color: palette.text }}>
      {/* Navbar placed outside the container to span full width */}
      <Navbar />
      
      <div style={styles.container}>
        {headerWithNotification}

        {/* Statistics Bar */}
        <div style={styles.statsBar}>
          {stats.map((stat, index) => (
            <div key={index} style={styles.statItem}>
              <div style={styles.statValue}>{stat.value}</div>
              <div style={styles.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Main Navigation Grid */}
        <div style={styles.navGrid}>
          {/* Projects Card */}
          <div style={styles.navCard}>
            <FiFolder style={styles.navIcon} />
            <h3 style={styles.navTitle}>Projects</h3>
            <p style={styles.navDescription}>Create, edit, and manage all translation projects. Organize content by chapters and assign teams.</p>
            <Link to="/admin/projects" style={styles.navLink}>
              <FiFolder size={18} /> Manage Projects
            </Link>
          </div>

          {/* Users Card */}
          <div style={styles.navCard}>
            <FiUsers style={styles.navIcon} />
            <h3 style={styles.navTitle}>Users</h3>
            <p style={styles.navDescription}>Manage annotators, reviewers, and administrators. Set permissions and track user activity.</p>
            <Link to="/admin/users" style={styles.navLink}>
              <FiUsers size={18} /> Manage Users
            </Link>
          </div>

          {/* Assignments Card */}
          <div style={styles.navCard}>
            <FiClipboard style={styles.navIcon} />
            <h3 style={styles.navTitle}>Assignments</h3>
            <p style={styles.navDescription}>View and manage all assignments. Monitor progress and reassign tasks as needed.</p>
            <Link to="/admin/assignments" style={styles.navLink}>
              <FiClipboard size={18} /> View Assignments
            </Link>
          </div>

          {/* Analytics Card */}
          <div style={styles.navCard}>
            <FiBarChart2 style={styles.navIcon} />
            <h3 style={styles.navTitle}>Analytics</h3>
            <p style={styles.navDescription}>View project statistics, user performance metrics, and system usage reports.</p>
            <Link to="/admin/analytics" style={styles.navLink}>
              <FiBarChart2 size={18} /> View Analytics
            </Link>
          </div>

          {/* Settings Card */}
          <div style={styles.navCard}>
            <FiSettings style={styles.navIcon} />
            <h3 style={styles.navTitle}>Settings</h3>
            <p style={styles.navDescription}>Configure system settings, manage languages, and customize workflow preferences.</p>
            <Link to="/admin/settings" style={styles.navLink}>
              <FiSettings size={18} /> System Settings
            </Link>
          </div>

          {/* Help & Support Card */}
          <div style={styles.navCard}>
            <FiHelpCircle style={styles.navIcon} />
            <h3 style={styles.navTitle}>Help & Support</h3>
            <p style={styles.navDescription}>Access documentation, tutorials, and contact support for assistance.</p>
            <Link to="/admin/support" style={styles.navLink}>
              <FiHelpCircle size={18} /> Get Help
            </Link>
          </div>
        </div>

        {/* Quick Actions Section */}
        <div style={styles.quickActions}>
          <h3 style={styles.sectionTitle}><FiSettings /> Quick Actions</h3>
          <div style={styles.quickActionsGrid}>
            <Link to="/admin/projects/new" style={{...styles.navLink, backgroundColor: '#10b981'}}>
              <FiFolder size={18} /> Create New Project
            </Link>
            <button 
              onClick={handleAddUser} 
              style={{...styles.navLink, backgroundColor: '#f59e0b', border: 'none', cursor: 'pointer'}}
            >
              <FiUsers size={18} /> Add New User
            </button>
          </div>
        </div>

        {/* Add User Modal */}
        {showAddUserModal && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Add New User</h2>
                <button style={styles.closeButton} onClick={handleCloseModal}>
                  <FiX />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={styles.formGroup}>
                  <label style={styles.label} htmlFor="name">Username</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={newUser.name}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter username"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label} htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={newUser.email}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter email address"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label} htmlFor="organization">Organization</label>
                  <input
                    type="text"
                    id="organization"
                    name="organization"
                    value={newUser.organization}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter organization"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label} htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={newUser.password}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="Enter password"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Languages</label>
                  <div style={styles.checkboxGroup}>
                    {languageOptions.map(lang => (
                      <label key={lang.value} style={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          value={lang.value}
                          checked={newUser.languages.includes(lang.value)}
                          onChange={handleLanguageChange}
                          style={styles.checkbox}
                        />
                        {lang.label}
                      </label>
                    ))}
                  </div>
                </div>

                {error && <div style={styles.errorMessage}>{error}</div>}

                <button 
                  type="submit" 
                  style={styles.submitButton}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Adding User...' : 'Add User'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Feedback Modal */}
        {showFeedbackModal && (
          <div style={styles.modalOverlay}>
            <div style={{...styles.modalContent, maxWidth: '800px'}}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>Recent Feedback</h2>
                <button style={styles.closeButton} onClick={() => setShowFeedbackModal(false)}>
                  <FiX />
                </button>
              </div>
              
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {recentFeedback.length === 0 ? (
                  <p style={{ textAlign: 'center', padding: '2rem', color: palette.subtext }}>
                    No feedback available
                  </p>
                ) : (
                  recentFeedback.map(feedback => (
                    <div key={feedback.id} style={styles.feedbackItem}>
                      <div style={styles.feedbackHeader}>
                        <strong>{feedback.annotator_name} ({feedback.annotator_email})</strong>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: feedback.status === 'open' ? '#fef3c7' : 
                                          feedback.status === 'in_progress' ? '#dbeafe' : '#dcfce7',
                          color: feedback.status === 'open' ? '#92400e' : 
                                feedback.status === 'in_progress' ? '#1e40af' : '#166534'
                        }}>
                          {feedback.status}
                        </span>
                      </div>
                      <p style={{ marginBottom: '0.5rem' }}><strong>Project:</strong> {feedback.project_title}</p>
                      <p style={{ marginBottom: '0.5rem' }}><strong>Segment:</strong> {feedback.segment_text}</p>
                      <p style={{ marginBottom: '0.5rem' }}><strong>Type:</strong> {feedback.feedback_type}</p>
                      <p style={{ marginBottom: '1rem' }}>{feedback.feedback_text}</p>
                      
                      {feedback.project_id && feedback.chapter_id && (
                        <Link 
                          to={`/admin/projects/${feedback.project_id}/chapters/${feedback.chapter_id}?highlightSegment=${feedback.segment_id}`}
                          style={styles.navLink}
                          onClick={() => setShowFeedbackModal(false)}
                        >
                          View Segment
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
