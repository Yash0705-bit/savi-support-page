import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../api/axiosInstance";
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import Navbar from "../../components/Navbar";
import { FiPlus, FiTrash2, FiBook, FiEye, FiLoader, FiAlertCircle, FiSearch, FiDownload, FiArrowLeft, FiX, FiUpload, FiFileText } from "react-icons/fi";

const ChaptersPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [downloading, setDownloading] = useState({});
  const [showAddChapterModal, setShowAddChapterModal] = useState(false);
  const [chapterName, setChapterName] = useState("");
  const [chapterText, setChapterText] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [modalMessage, setModalMessage] = useState("");

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const fetchData = async () => {
    try {
      const [projectRes, chaptersRes] = await Promise.all([
        axios.get(`/admin/project/${projectId}`),
        axios.get(`/admin/project/${projectId}/chapters`)
      ]);
      setProject(projectRes.data);
      setChapters(chaptersRes.data);
    } catch (err) {
      setError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to read file as text
  const readFileAsText = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  };

  const handleAddChapter = async (e) => {
    e.preventDefault();
    if (!projectId) {
      setModalMessage("Project ID is missing");
      return;
    }
    
    try {
      let finalChapterText = chapterText;
      
      // If a file is selected, read its contents
      if (selectedFile) {
        try {
          const fileContent = await readFileAsText(selectedFile);
          finalChapterText = fileContent;
        } catch (err) {
          setModalMessage("Error reading file");
          return;
        }
      }
      
      await axios.post(`/admin/project/${projectId}/chapter`, {
        name: chapterName,
        chapter_text: finalChapterText
      });
      
      setModalMessage("Chapter added successfully");
      setChapterName("");
      setChapterText("");
      setSelectedFile(null);
      
      // Refresh chapters list
      const res = await axios.get(`/admin/project/${projectId}/chapters`);
      setChapters(res.data);
      
      // Close modal after a short delay
      setTimeout(() => {
        setShowAddChapterModal(false);
        setModalMessage("");
      }, 1500);
    } catch (err) {
      setModalMessage("Error adding chapter");
    }
  };

  // Handle file selection
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check if file is a text file
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        setSelectedFile(file);
        // Clear text area when file is selected
        setChapterText("");
      } else {
        setModalMessage("Please select a text file (.txt)");
      }
    }
  };

  // Handle text area change
  const handleTextChange = (e) => {
    setChapterText(e.target.value);
    // Clear file selection when typing in text area
    if (e.target.value) {
      setSelectedFile(null);
    }
  };

  const handleDeleteChapter = (chapterId) => {
    confirmAlert({
      title: 'Confirm Deletion',
      message: 'Are you sure you want to delete this chapter and all its contents? This action cannot be undone.',
      buttons: [
        {
          label: 'Delete',
          className: 'confirm-delete-btn',
          onClick: async () => {
            try {
              await axios.delete(`/admin/chapter/${chapterId}`);
              setChapters(chapters.filter(c => c.id !== chapterId));
            } catch (err) {
              setError("Failed to delete chapter");
            }
          }
        },
        {
          label: 'Cancel',
          className: 'confirm-cancel-btn',
          onClick: () => {}
        }
      ]
    });
  };

  const handleDownloadSegments = async (chapterId) => {
    try {
      setDownloading(prev => ({ ...prev, [chapterId]: true }));
      
      const response = await axios.get(`http://localhost:5000/api/admin/chapter/${chapterId}/download_segments_usr`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      
      const contentDisposition = response.headers['content-disposition'];
      let filename = `chapter_${chapterId}_segments_usr.txt`;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
        if (filenameMatch && filenameMatch.length === 2) {
          filename = filenameMatch[1];
        }
      }
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (err) {
      setError("Failed to download segments");
      console.error("Download error:", err);
    } finally {
      setDownloading(prev => ({ ...prev, [chapterId]: false }));
    }
  };

  const filteredChapters = chapters
    .filter(chapter => 
      chapter.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortOrder === "asc") {
        return a.title.localeCompare(b.title);
      } else {
        return b.title.localeCompare(a.title);
      }
    });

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
        <div style={{ fontSize: "1.1rem", color: "#64748b" }}>Loading chapters...</div>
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
  
  if (error) return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      <Navbar />
      <div style={{
        background: "#fef6f6",
        border: "1px solid #f8d7da",
        color: "#721c24",
        padding: "2rem",
        borderRadius: "0.75rem",
        textAlign: "center",
        margin: "2rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "1rem"
      }}>
        <FiAlertCircle size={32} />
        <p style={{ margin: 0, fontSize: "1.1rem" }}>Error: {error}</p>
        <button style={{
          padding: "0.75rem 1.5rem",
          background: "#dc3545",
          color: "white",
          border: "none",
          borderRadius: "0.5rem",
          cursor: "pointer",
          transition: "background 0.2s",
          fontWeight: "500"
        }} onClick={fetchData}>
          Try Again
        </button>
      </div>
    </div>
  );
  
  if (!project) return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      <Navbar />
      <div style={{
        padding: "2rem",
        textAlign: "center"
      }}>
        <p style={{ marginBottom: "1.5rem", fontSize: "1.1rem", color: "#64748b" }}>Project not found</p>
        <Link to="/admin/projects" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.75rem 1.5rem",
          backgroundColor: "#6366f1",
          color: "white",
          borderRadius: "0.5rem",
          textDecoration: "none",
          fontWeight: "500",
          transition: "all 0.2s ease"
        }}>
          <FiArrowLeft size={16} /> Back to Projects
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      <Navbar />
      <div style={{ padding: "2rem", maxWidth: "100%", margin: "0" }}>

        <div style={{
          display: "flex",
          alignItems: "center",
          marginBottom: "1.5rem",
          fontSize: "0.95rem",
          color: "#64748b"
        }}>
          <Link to="/admin/projects" style={{
            color: "#6366f1",
            textDecoration: "none",
            fontWeight: "500"
          }}>
            Projects
          </Link>
          <span style={{ margin: "0 0.5rem" }}>/</span>
          <span style={{ color: "#475569", fontWeight: "500" }}>{project.title}</span>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "2rem",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <div>
            <h1 style={{
              fontSize: "2rem",
              fontWeight: "700",
              margin: "0 0 0.5rem 0",
              color: "#1e293b"
            }}>
              {project.title}
            </h1>
            <p style={{
              color: "#64748b",
              margin: 0,
              fontSize: "1.05rem",
              lineHeight: "1.5",
              maxWidth: "600px"
            }}>
              {project.description}
            </p>
          </div>
          <button
            onClick={() => setShowAddChapterModal(true)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.875rem 1.5rem",
              backgroundColor: "#6366f1",
              color: "white",
              borderRadius: "0.75rem",
              textDecoration: "none",
              fontWeight: "600",
              transition: "all 0.2s ease",
              boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.3)",
              whiteSpace: "nowrap",
              border: "none",
              cursor: "pointer"
            }}
          >
            <FiPlus size={18} /> Add New Chapter
          </button>
        </div>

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
              placeholder="Search chapters..."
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
            gap: "0.75rem"
          }}>
            <label style={{
              fontSize: "0.95rem",
              color: "#64748b",
              fontWeight: "500"
            }}>
              Sort by:
            </label>
            <select 
              value={sortOrder} 
              onChange={(e) => setSortOrder(e.target.value)}
              style={{
                padding: "0.75rem 1rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                backgroundColor: "white",
                fontSize: "0.95rem",
                color: "#374151",
                cursor: "pointer"
              }}
            >
              <option value="asc">Title (A-Z)</option>
              <option value="desc">Title (Z-A)</option>
            </select>
          </div>
        </div>

        {filteredChapters.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "4rem 2rem",
            backgroundColor: "white",
            borderRadius: "1rem",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
            margin: "2rem 0"
          }}>
            <div style={{ fontSize: "4rem", marginBottom: "1.5rem" }}>📚</div>
            <h3 style={{ 
              fontSize: "1.5rem", 
              color: "#334155", 
              marginBottom: "1rem",
              fontWeight: "600"
            }}>
              {searchTerm ? "No chapters found" : "No chapters yet"}
            </h3>
            <p style={{ 
              color: "#64748b", 
              marginBottom: "2rem",
              fontSize: "1.1rem"
            }}>
              {searchTerm ? "Try adjusting your search terms" : "Get started by adding your first chapter"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowAddChapterModal(true)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.875rem 1.75rem",
                  backgroundColor: "#6366f1",
                  color: "white",
                  borderRadius: "0.75rem",
                  textDecoration: "none",
                  fontWeight: "600",
                  transition: "all 0.2s ease",
                  boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.3)",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                <FiPlus size={18} /> Create First Chapter
              </button>
            )}
          </div>
        ) : (
          <>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
              gap: "1.5rem",
              marginBottom: "2rem"
            }}>
              {filteredChapters.map(chapter => (
                <div key={chapter.id} style={{
                  backgroundColor: "white",
                  borderRadius: "1rem",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
                  transition: "all 0.3s ease",
                  position: "relative",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%"
                }}>
                  <button 
                    onClick={() => handleDeleteChapter(chapter.id)}
                    style={{
                      position: "absolute",
                      top: "1rem",
                      right: "1rem",
                      width: "2.25rem",
                      height: "2.25rem",
                      background: "rgba(220, 53, 69, 0.1)",
                      border: "none",
                      borderRadius: "0.5rem",
                      color: "#dc2626",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s",
                      zIndex: 10
                    }}
                    title="Delete chapter"
                  >
                    <FiTrash2 size={16} />
                  </button>
                  
                  <div style={{ padding: "1.75rem" }}>
                    <h3 style={{
                      margin: "0 0 1rem 0",
                      fontSize: "1.25rem",
                      fontWeight: "600",
                      color: "#1e293b",
                      lineHeight: "1.4",
                      paddingRight: "2.5rem"
                    }}>
                      {chapter.title}
                    </h3>
                    
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#64748b",
                      fontSize: "0.95rem",
                      marginBottom: "0.5rem",
                      backgroundColor: "#f8fafc",
                      padding: "0.5rem 1rem",
                      borderRadius: "0.5rem",
                      width: "fit-content"
                    }}>
                      <FiBook size={16} />
                      {chapter.sentence_count || 0} sentences
                    </div>
                    
                    {chapter.chapter_text && (
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        color: "#64748b",
                        fontSize: "0.95rem",
                        marginBottom: "1.5rem",
                        backgroundColor: "#f0fdf4",
                        padding: "0.5rem 1rem",
                        borderRadius: "0.5rem",
                        width: "fit-content"
                      }}>
                        <FiFileText size={16} />
                        {chapter.chapter_text.length > 100 
                          ? `${chapter.chapter_text.substring(0, 100)}...` 
                          : chapter.chapter_text
                        }
                      </div>
                    )}
                    
                    <div style={{
                      display: "flex",
                      gap: "0.75rem",
                      flexWrap: "wrap"
                    }}>
                      <Link 
                        to={`/admin/projects/${projectId}/chapters/${chapter.id}`} 
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem 1.25rem",
                          backgroundColor: "#f8fafc",
                          color: "#374151",
                          border: "1px solid #e2e8f0",
                          borderRadius: "0.5rem",
                          textDecoration: "none",
                          fontSize: "0.95rem",
                          fontWeight: "500",
                          transition: "all 0.2s",
                          flex: 1,
                          justifyContent: "center"
                        }}
                      >
                        <FiEye size={16} /> View Content
                      </Link>
                      
                      <button
                        onClick={() => handleDownloadSegments(chapter.id)}
                        disabled={downloading[chapter.id]}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          padding: "0.75rem 1.25rem",
                          backgroundColor: downloading[chapter.id] ? "#94a3b8" : "#10b981",
                          color: "white",
                          border: "none",
                          borderRadius: "0.5rem",
                          fontSize: "0.95rem",
                          fontWeight: "500",
                          cursor: downloading[chapter.id] ? "not-allowed" : "pointer",
                          transition: "all 0.2s",
                          flex: 1,
                          justifyContent: "center"
                        }}
                        title="Download segments"
                      >
                        {downloading[chapter.id] ? (
                          <FiLoader style={{ animation: "spin 1s linear infinite" }} size={16} />
                        ) : (
                          <FiDownload size={16} />
                        )}
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div style={{
              padding: "1rem",
              textAlign: "center",
              color: "#64748b",
              fontSize: "0.95rem",
              borderTop: "1px solid #e2e8f0",
              backgroundColor: "white",
              borderRadius: "0.75rem"
            }}>
              <p style={{ margin: 0 }}>
                {filteredChapters.length} chapter{filteredChapters.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </>
        )}
      </div>
      
      {/* Add Chapter Modal */}
      {showAddChapterModal && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "1rem"
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "0.75rem",
            width: "100%",
            maxWidth: "600px",
            maxHeight: "90vh",
            overflow: "auto",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "1.5rem",
              borderBottom: "1px solid #e2e8f0"
            }}>
              <h2 style={{
                margin: 0,
                fontSize: "1.5rem",
                fontWeight: "600",
                color: "#1e293b"
              }}>
                Add New Chapter
              </h2>
              <button
                onClick={() => {
                  setShowAddChapterModal(false);
                  setModalMessage("");
                  setChapterName("");
                  setChapterText("");
                  setSelectedFile(null);
                }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                  fontSize: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <FiX />
              </button>
            </div>
            
            <div style={{ padding: "1.5rem" }}>
              <form onSubmit={handleAddChapter}>
                <div style={{ marginBottom: "1.5rem" }}>
                  <label style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: "500",
                    color: "#374151"
                  }}>
                    Chapter Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter chapter name"
                    value={chapterName}
                    onChange={(e) => setChapterName(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem 1rem",
                      border: "1px solid #d1d5db",
                      borderRadius: "0.5rem",
                      fontSize: "1rem",
                      boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                      transition: "all 0.2s ease"
                    }}
                  />
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                  <label style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: "500",
                    color: "#374151"
                  }}>
                    Chapter Text
                  </label>
                  
                  <div style={{ marginBottom: "1rem" }}>
                    <textarea
                      placeholder="Enter chapter text or upload a file below"
                      value={chapterText}
                      onChange={handleTextChange}
                      rows={6}
                      style={{
                        width: "100%",
                        padding: "0.75rem 1rem",
                        border: "1px solid #d1d5db",
                        borderRadius: "0.5rem",
                        fontSize: "1rem",
                        boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                        transition: "all 0.2s ease",
                        resize: "vertical"
                      }}
                    />
                  </div>
                  
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    flexWrap: "wrap"
                  }}>
                    <span style={{ color: "#64748b", fontSize: "0.95rem" }}>Or upload a text file:</span>
                    <input
                      type="file"
                      accept=".txt,.text"
                      onChange={handleFileSelect}
                      style={{
                        padding: "0.5rem",
                        border: "1px solid #d1d5db",
                        borderRadius: "0.5rem",
                        fontSize: "0.95rem"
                      }}
                    />
                  </div>
                  
                  {selectedFile && (
                    <div style={{
                      marginTop: "0.5rem",
                      padding: "0.5rem",
                      backgroundColor: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "0.5rem",
                      fontSize: "0.95rem",
                      color: "#166534",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem"
                    }}>
                      <FiFileText size={16} />
                      Selected file: {selectedFile.name}
                    </div>
                  )}
                </div>
                
                {modalMessage && (
                  <div style={{
                    padding: "0.75rem 1rem",
                    borderRadius: "0.5rem",
                    marginBottom: "1.5rem",
                    backgroundColor: modalMessage.includes("Error") ? "#fef2f2" : "#f0fdf4",
                    color: modalMessage.includes("Error") ? "#991b1b" : "#166534",
                    border: `1px solid ${modalMessage.includes("Error") ? "#fecaca" : "#bbf7d0"}`
                  }}>
                    {modalMessage}
                  </div>
                )}
                
                <div style={{
                  display: "flex",
                  gap: "0.75rem",
                  justifyContent: "flex-end"
                }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddChapterModal(false);
                      setModalMessage("");
                      setChapterName("");
                      setChapterText("");
                      setSelectedFile(null);
                    }}
                    style={{
                      padding: "0.75rem 1.5rem",
                      backgroundColor: "#f3f4f6",
                      color: "#374151",
                      border: "none",
                      borderRadius: "0.5rem",
                      fontWeight: "500",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: "0.75rem 1.5rem",
                      backgroundColor: "#6366f1",
                      color: "white",
                      border: "none",
                      borderRadius: "0.5rem",
                      fontWeight: "500",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                  >
                    Add Chapter
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default ChaptersPage;