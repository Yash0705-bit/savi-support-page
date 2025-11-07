import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "../../api/axiosInstance";
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import Navbar from "../../components/Navbar";
import { FiPlus, FiTrash2, FiBook, FiEye, FiLoader, FiAlertCircle, FiSearch, FiX } from "react-icons/fi";

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    language: "hindi"
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get("/admin/projects");
      setProjects(res.data);
    } catch (err) {
      setError("Failed to fetch projects. Please try again later.");
      console.error("Fetch projects error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = (projectId, projectTitle) => {
    confirmAlert({
      title: 'Confirm Deletion',
      message: `Are you sure you want to delete "${projectTitle}" and all its contents? This action cannot be undone.`,
      buttons: [
        {
          label: 'Delete',
          onClick: async () => {
            try {
              await axios.delete(`/admin/project/${projectId}`);
              setProjects(projects.filter(p => p.id !== projectId));
            } catch (err) {
              setError("Failed to delete project. Please try again.");
            }
          }
        },
        {
          label: 'Cancel',
          onClick: () => {}
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
      overlayClassName: 'overlay-custom-class-name'
    });
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/admin/project", newProject);
      setMessage("Project created successfully");
      
      // Add the new project to the list
      setProjects([...projects, res.data]);
      
      // Reset form and close modal
      setNewProject({
        title: "",
        description: "",
        language: "hindi"
      });
      setShowModal(false);
      setMessage("");
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || "Error creating project");
    }
  };

  const filteredProjects = projects.filter(project => 
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Available languages
  const languages = [
    { value: "hindi", label: "Hindi" },
    { value: "english", label: "English" },
    { value: "sanskrit", label: "Sanskrit" },
    { value: "marathi", label: "Marathi" },
    { value: "bengali", label: "Bengali" }
  ];

  // Modal styles
  const modalStyles = {
    overlay: {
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
      padding: '2rem'
    },
    modal: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '2rem',
      maxWidth: '500px',
      width: '100%',
      maxHeight: '90vh',
      overflowY: 'auto',
      position: 'relative',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
    },
    closeButton: {
      position: 'absolute',
      top: '1rem',
      right: '1rem',
      background: 'none',
      border: 'none',
      fontSize: '1.5rem',
      cursor: 'pointer',
      color: '#64748b',
      padding: '0.25rem',
      borderRadius: '4px',
      '&:hover': {
        backgroundColor: '#f1f5f9'
      }
    },
    heading: {
      color: '#1e293b',
      textAlign: 'center',
      marginBottom: '1.5rem',
      fontSize: '1.5rem',
      fontWeight: '600'
    },
    input: {
      width: '100%',
      padding: '0.75rem 1rem',
      marginBottom: '1rem',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '1rem',
      backgroundColor: 'white',
      '&:focus': {
        outline: 'none',
        borderColor: '#6366f1',
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)'
      }
    },
    textarea: {
      width: '100%',
      minHeight: '100px',
      padding: '0.75rem 1rem',
      marginBottom: '1rem',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '1rem',
      resize: 'vertical',
      fontFamily: 'inherit',
      '&:focus': {
        outline: 'none',
        borderColor: '#6366f1',
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)'
      }
    },
    select: {
      width: '100%',
      padding: '0.75rem 1rem',
      marginBottom: '1rem',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '1rem',
      backgroundColor: 'white',
      '&:focus': {
        outline: 'none',
        borderColor: '#6366f1',
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)'
      }
    },
    button: {
      width: '100%',
      padding: '0.75rem',
      backgroundColor: '#6366f1',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '1rem',
      cursor: 'pointer',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#4f46e5'
      },
      '&:disabled': {
        backgroundColor: '#cbd5e1',
        cursor: 'not-allowed'
      }
    },
    message: {
      marginTop: '1rem',
      padding: '0.75rem 1rem',
      borderRadius: '8px',
      fontSize: '0.9rem'
    },
    success: {
      color: '#065f46',
      backgroundColor: '#d1fae5',
      border: '1px solid #a7f3d0'
    },
    error: {
      color: '#991b1b',
      backgroundColor: '#fee2e2',
      border: '1px solid #fecaca'
    }
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      <Navbar />
      <div style={{ 
        display: "flex", 
        flexDirection: "column", 
        alignItems: "center", 
        justifyContent: "center", 
        padding: "3rem",
        minHeight: "calc(100vh - 80px)"
      }}>
        <FiLoader style={{ fontSize: "2.5rem", marginBottom: "1.5rem", animation: "spin 1s linear infinite", color: "#6366f1" }} />
        <div style={{ fontSize: "1.1rem", color: "#64748b" }}>Loading projects...</div>
      </div>
      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
  
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      <Navbar />
      
      {/* Success Message */}
      {message && (
        <div style={{
          position: 'fixed',
          top: '100px',
          right: '2rem',
          zIndex: 1001,
          ...modalStyles.message,
          ...(message.includes("Error") ? modalStyles.error : modalStyles.success)
        }}>
          {message}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={modalStyles.overlay}>
          <div style={modalStyles.modal}>
            <button 
              style={modalStyles.closeButton}
              onClick={() => setShowModal(false)}
            >
              <FiX />
            </button>
            
            <h2 style={modalStyles.heading}>Create New Project</h2>
            
            <form onSubmit={handleCreateProject}>
              <input
                style={modalStyles.input}
                type="text"
                placeholder="Project Title"
                value={newProject.title}
                onChange={(e) => setNewProject({...newProject, title: e.target.value})}
                required
              />
              
              <textarea
                style={modalStyles.textarea}
                placeholder="Project Description (Optional)"
                value={newProject.description}
                onChange={(e) => setNewProject({...newProject, description: e.target.value})}
              />
              
              <select
                style={modalStyles.select}
                value={newProject.language}
                onChange={(e) => setNewProject({...newProject, language: e.target.value})}
                required
              >
                {languages.map(lang => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
              
              <button 
                type="submit" 
                style={modalStyles.button}
                disabled={!newProject.title.trim()}
              >
                Create Project
              </button>
            </form>
          </div>
        </div>
      )}

      <div style={{ padding: "2rem", maxWidth: "100%", margin: "0" }}>
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          marginBottom: "2rem",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <h1 style={{ 
            color: "#1e293b", 
            margin: 0, 
            fontSize: "2.25rem", 
            fontWeight: "700",
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}>
            Projects Management
          </h1>
          <button 
            onClick={() => setShowModal(true)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.875rem 1.5rem",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "0.75rem",
              fontWeight: "600",
              transition: "all 0.2s ease",
              boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.3), 0 2px 4px -1px rgba(99, 102, 241, 0.1)",
              whiteSpace: "nowrap",
              cursor: "pointer",
              '&:hover': {
                backgroundColor: '#4f46e5'
              }
            }}
          >
            <FiPlus size={18} /> New Project
          </button>
        </div>

        {/* Rest of your existing ProjectsPage code remains the same */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <div style={{
            position: "relative",
            flex: "1",
            minWidth: "300px",
            maxWidth: "500px"
          }}>
            <FiSearch style={{
              position: "absolute",
              left: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "#94a3b8",
              fontSize: "1.25rem"
            }} />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "0.875rem 1rem 0.875rem 3rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.75rem",
                fontSize: "1rem",
                backgroundColor: "white",
                boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.05)",
                transition: "all 0.2s ease"
              }}
            />
          </div>
          
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            color: "#64748b",
            fontSize: "0.95rem"
          }}>
            <span>{filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''} found</span>
          </div>
        </div>

        {error && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            color: "#dc2626",
            padding: "1rem 1.5rem",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "0.75rem",
            marginBottom: "2rem"
          }}>
            <FiAlertCircle size={20} />
            <div>{error}</div>
          </div>
        )}

        {filteredProjects.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "4rem 2rem",
            backgroundColor: "white",
            borderRadius: "1rem",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
            margin: "2rem 0"
          }}>
            <div style={{ fontSize: "4rem", marginBottom: "1.5rem" }}>📁</div>
            <h3 style={{ 
              fontSize: "1.5rem", 
              color: "#334155", 
              marginBottom: "1rem",
              fontWeight: "600"
            }}>
              {searchTerm ? "No projects found" : "No projects yet"}
            </h3>
            <p style={{ 
              color: "#64748b", 
              marginBottom: "2rem",
              fontSize: "1.1rem"
            }}>
              {searchTerm ? "Try adjusting your search terms" : "Get started by creating your first project"}
            </p>
            <button 
              onClick={() => setShowModal(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.875rem 1.75rem",
                backgroundColor: "#6366f1",
                color: "white",
                border: "none",
                borderRadius: "0.75rem",
                fontWeight: "600",
                transition: "all 0.2s ease",
                boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.3)",
                cursor: "pointer",
                '&:hover': {
                  backgroundColor: '#4f46e5'
                }
              }}
            >
              <FiPlus size={18} /> Create Project
            </button>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
            gap: "1.5rem",
            alignItems: "stretch"
          }}>
            {filteredProjects.map(project => (
              <div key={project.id} style={{
                border: "1px solid #e2e8f0",
                borderRadius: "1rem",
                padding: "1.75rem",
                backgroundColor: "white",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
                position: "relative",
                transition: "all 0.3s ease",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                height: "100%"
              }}>
                <button 
                  onClick={() => handleDeleteProject(project.id, project.title)}
                  style={{
                    position: "absolute",
                    top: "1.25rem",
                    right: "1.25rem",
                    background: "#fef2f2",
                    border: "none",
                    borderRadius: "0.5rem",
                    color: "#dc2626",
                    cursor: "pointer",
                    padding: "0.5rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.2s ease",
                    zIndex: 10
                  }}
                  title="Delete project"
                >
                  <FiTrash2 size={18} />
                </button>
                
                <div style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "4px",
                  background: "linear-gradient(90deg, #6366f1, #8b5cf6)"
                }} />
                
                <h3 style={{
                  marginTop: "0.5rem",
                  marginBottom: "0.75rem",
                  color: "#1e293b",
                  fontSize: "1.35rem",
                  fontWeight: "600",
                  lineHeight: "1.4",
                  paddingRight: "2rem"
                }}>
                  {project.title}
                </h3>
                
                <p style={{
                  color: "#64748b",
                  margin: "0.75rem 0",
                  lineHeight: "1.6",
                  fontSize: "0.95rem",
                  display: "-webkit-box",
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  flex: 1
                }}>
                  {project.description || "No description provided for this project."}
                </p>
                
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  margin: "1.5rem 0 1rem"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    color: "#64748b",
                    fontSize: "0.95rem",
                    fontWeight: "500"
                  }}>
                    <FiBook size={18} />
                    {project.chapter_count || 0} chapters
                  </div>
                  
                  <span style={{
                    color: "white",
                    backgroundColor: "#6366f1",
                    padding: "0.35rem 0.875rem",
                    borderRadius: "1rem",
                    fontSize: "0.85rem",
                    fontWeight: "600"
                  }}>
                    {project.language ? project.language.toUpperCase() : 'HINDI'}
                  </span>
                  {project.organization && (
                    <span style={{
                      color: "#64748b",
                      fontSize: "0.75rem",
                      fontWeight: "500"
                    }}>
                      {project.organization}
                    </span>
                  )}
                </div>
                
                <div style={{
                  display: "flex",
                  gap: "0.75rem",
                  marginTop: "auto"
                }}>
                  <Link 
                    to={`/admin/projects/${project.id}/chapters`} 
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.75rem 1.25rem",
                      backgroundColor: "white",
                      color: "#6366f1",
                      border: "1px solid #e2e8f0",
                      borderRadius: "0.75rem",
                      textDecoration: "none",
                      fontWeight: "500",
                      transition: "all 0.2s ease",
                      flex: 1,
                      justifyContent: "center"
                    }}
                  >
                    <FiEye size={16} /> View Chapters
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectsPage;