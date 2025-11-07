// src/pages/admin/ChapterDetailsPage.js
import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import axios from "../../api/axiosInstance";
import AddSentencesModal from "../modals/AddSentencesModal";
import AddSegmentsModal from "../modals/AddSegmentsModal";
import AddUSRsModal from "../modals/AddUSRsModal";
import Navbar from "../../components/Navbar";
import { message } from 'antd'; 
import './chapterdetails.css'

const ChapterDetailsPage = () => {
  const { projectId, chapterId } = useParams();
  const [project, setProject] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [sentences, setSentences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("sentences");
  const [showAddSentencesModal, setShowAddSentencesModal] = useState(false);
  const [showAddSegmentsModal, setShowAddSegmentsModal] = useState(false);
  const [showAddUSRsModal, setShowAddUSRsModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [showBulkAssignModal, setShowBulkAssignModal] = useState(false);
  const [showBulkReviewAssignModal, setShowBulkReviewAssignModal] = useState(false);
  const [bulkAnnotatorId, setBulkAnnotatorId] = useState("");
  const [bulkReviewerId, setBulkReviewerId] = useState("");
  const [bulkSectionPermissions, setBulkSectionPermissions] = useState({
    lexical: false,
    dependency: false,
    discourse: false,
    construction: false
  });
  const [batchIndex, setBatchIndex] = useState(0);
  const [allSegmentIds, setAllSegmentIds] = useState([]);
  const [batchSegmentIds, setBatchSegmentIds] = useState([]);
  const [batchSelectedSegments, setBatchSelectedSegments] = useState([]);
  const [highlightedSegment, setHighlightedSegment] = useState(null);
  const [scrollToSegment, setScrollToSegment] = useState(false);
  const { search } = useLocation();
  const queryParams = new URLSearchParams(search);
  const [editingSegment, setEditingSegment] = useState(null);
  const [editSegmentData, setEditSegmentData] = useState({
    text: '',
    wxtext: '',
    englishtext: '',
    segment_id: ''
  });
  const [showAddSubsegmentModal, setShowAddSubsegmentModal] = useState(false);
  const [selectedSentenceForSubsegment, setSelectedSentenceForSubsegment] = useState(null);
  const [newSubsegmentData, setNewSubsegmentData] = useState({
    text: '',
    wxtext: '',
    englishtext: '',
    segment_id: ''
  });
  const [searchQuery, setSearchQuery] = useState("");
  
  // USR Assignment State
  const [showUSRAssignModal, setShowUSRAssignModal] = useState(false);
  const [showUSRBulkAssignModal, setShowUSRBulkAssignModal] = useState(false);
  const [selectedUSRs, setSelectedUSRs] = useState([]);
  const [usrAnnotatorId, setUsrAnnotatorId] = useState("");
  const [usrReviewerId, setUsrReviewerId] = useState("");
  const [usrPermissions, setUsrPermissions] = useState({
    lexical: false,
    dependency: false,
    discourse: false,
    construction: false
  });
  const [selectedSegmentId, setSelectedSegmentId] = useState(null);

  const BATCH_SIZE = 20;

  useEffect(() => {
    if (scrollToSegment && highlightedSegment) {
      const element = document.getElementById(`segment-${highlightedSegment}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.style.backgroundColor = '#fff3cd';
        setTimeout(() => {
          element.style.backgroundColor = '';
        }, 3000);
        setScrollToSegment(false);
      }
    }
  }, [scrollToSegment, highlightedSegment]);

  // Add this useEffect to handle URL parameters
  useEffect(() => {
    const highlightSegment = queryParams.get('highlightSegment');
    if (highlightSegment) {
      setHighlightedSegment(parseInt(highlightSegment));
      setScrollToSegment(true);
      setActiveTab("segments"); // Switch to segments tab
      
      // Clean up the URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, [search]);

const fetchData = async () => {
  try {
    const [projectRes, chapterRes, sentencesRes, usersRes] = await Promise.all([
      axios.get(`/admin/project/${projectId}`),
      axios.get(`/admin/chapter/${chapterId}`),
      axios.get(`/admin/chapter/${chapterId}/sentences`),
      axios.get('/admin/users')
    ]);

    // Get segments and USRs for each sentence with proper assignments
    const sentencesWithDetails = await Promise.all(
      sentencesRes.data.map(async sentence => {
        const segmentsRes = await axios.get(`/admin/sentence/${sentence.id}/segments`);
        const segmentsWithDetails = await Promise.all(
          segmentsRes.data.map(async segment => {
            try {
              // Get assignments with user details
              const assignmentsRes = await axios.get(`/admin/segment_assignments/${segment.id}`);
              
              // Enhance assignments with user information
              const assignmentsWithUsers = await Promise.all(
                assignmentsRes.data.map(async assignment => {
                  const annotator = usersRes.data.find(u => u.id === assignment.annotator_id);
                  const reviewer = assignment.reviewer_id ? 
                    usersRes.data.find(u => u.id === assignment.reviewer_id) : null;
                  
                  return {
                    ...assignment,
                    annotator_name: annotator ? `${annotator.name} (${annotator.email})` : 'Unknown',
                    reviewer_name: reviewer ? `${reviewer.name} (${reviewer.email})` : null,
                    assigned_tabs: [
                      assignment.assign_lexical ? 'lexical' : null,
                      assignment.assign_dependency ? 'dependency' : null,
                      assignment.assign_discourse ? 'discourse' : null,
                      assignment.assign_construction ? 'construction' : null
                    ].filter(Boolean).join(', ')
                  };
                })
              );
              
              // Get USRs with creator information
              let usrsWithCreator = [];
              try {
                const usrsRes = await axios.get(`/admin/segment/${segment.id}/usrs`);
                usrsWithCreator = usrsRes.data.map(usr => {
                  const creator = usersRes.data.find(u => u.id === usr.created_by);
                  return {
                    ...usr,
                    created_by_name: creator ? `${creator.name} (${creator.email})` : 'Unknown',
                    created_at: usr.created_at || null
                  };
                });
              } catch (error) {
                console.warn(`Could not fetch USRs for segment ${segment.id}:`, error);
              }
              
              return {
                ...segment,
                assignments: assignmentsWithUsers,
                usrs: usrsWithCreator || []
              };
            } catch (error) {
              console.error(`Error fetching data for segment ${segment.id}:`, error);
              return {
                ...segment,
                assignments: [],
                usrs: []
              };
            }
          })
        );
        return {
          ...sentence,
          segments: segmentsWithDetails
        };
      })
    );
    
    setProject(projectRes.data);
    setChapter(chapterRes.data);
    setSentences(sentencesWithDetails);
    setUsers(usersRes.data);
    
    // Extract all segment IDs for batch assignment
    const allSegments = sentencesWithDetails.flatMap(sentence => 
      sentence.segments?.map(segment => segment.id) || []
    );
    setAllSegmentIds(allSegments);
    updateBatchSegmentIds(allSegments, 0);
  } catch (err) {
    setError("Failed to fetch data");
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  const filterContentBySearch = (content) => {
    if (!searchQuery.trim()) return content;
    
    const query = searchQuery.toLowerCase().trim();
    
    if (activeTab === "sentences") {
      return content.filter(sentence => 
        (sentence.sentence_id && sentence.sentence_id.toLowerCase().includes(query)) ||
        (sentence.id && sentence.id.toString().toLowerCase().includes(query))
      );
    } else if (activeTab === "segments") {
      return content.filter(sentence => {
        // Check if the sentence itself matches
        const sentenceMatches = (
          (sentence.sentence_id && sentence.sentence_id.toLowerCase().includes(query)) ||
          (sentence.id && sentence.id.toString().toLowerCase().includes(query))
        );
        
        // Check if any segments in this sentence match
        const segmentMatches = sentence.segments?.some(segment => 
          (segment.segment_id && segment.segment_id.toLowerCase().includes(query)) ||
          (segment.id && segment.id.toString().toLowerCase().includes(query))
        );
        
        return sentenceMatches || segmentMatches;
      });
    } else if (activeTab === "usrs") {
      return content.filter(sentence => {
        // Check if the sentence itself matches
        const sentenceMatches = (
          (sentence.sentence_id && sentence.sentence_id.toLowerCase().includes(query)) ||
          (sentence.id && sentence.id.toString().toLowerCase().includes(query))
        );
        
        // Check if any segments in this sentence match
        const segmentMatches = sentence.segments?.some(segment => 
          (segment.segment_id && segment.segment_id.toLowerCase().includes(query)) ||
          (segment.id && segment.id.toString().toLowerCase().includes(query))
        );
        
        return sentenceMatches || segmentMatches;
      });
    }
    
    return content;
  };

  const updateBatchSegmentIds = (allIds, index) => {
    const start = index * BATCH_SIZE;
    const end = Math.min(start + BATCH_SIZE, allIds.length);
    setBatchSegmentIds(allIds.slice(start, end));
  };

  useEffect(() => {
    fetchData();
  }, [projectId, chapterId]);

  const handleSentencesAdded = () => {
    setShowAddSentencesModal(false);
    fetchData();
  };

  const handleSegmentsAdded = () => {
    setShowAddSegmentsModal(false);
    fetchData();
  };

  const handleEditSegment = (segment) => {
    setEditingSegment(segment.id);
    setEditSegmentData({
      text: segment.text,
      wxtext: segment.wxtext || '',
      englishtext: segment.englishtext || '',
      segment_id: segment.segment_id || ''
    });
  };

  const handleSaveSegmentEdit = async () => {
    try {
      await axios.put(`/admin/segment/${editingSegment}`, editSegmentData);
      setEditingSegment(null);
      setEditSegmentData({ text: '', wxtext: '', englishtext: '', segment_id: '' });
      fetchData();
      message.success("Segment updated successfully");
    } catch (err) {
      setError("Failed to update segment");
      console.error(err);
    }
  };

  const handleCancelEdit = () => {
    setEditingSegment(null);
    setEditSegmentData({ text: '', wxtext: '', englishtext: '', segment_id: '' });
  };

  const handleAddSubsegment = (sentence) => {
    setSelectedSentenceForSubsegment(sentence);
    setNewSubsegmentData({ text: '', wxtext: '', englishtext: '', segment_id: '' });
    setShowAddSubsegmentModal(true);
  };

  const handleCreateSubsegment = async () => {
    try {
      await axios.post(`/admin/sentence/${selectedSentenceForSubsegment.id}/subsegment`, newSubsegmentData);
      setShowAddSubsegmentModal(false);
      setSelectedSentenceForSubsegment(null);
      setNewSubsegmentData({ text: '', wxtext: '', englishtext: '', segment_id: '' });
      fetchData();
      message.success("Sub-segment created successfully");
    } catch (err) {
      setError("Failed to create sub-segment");
      console.error(err);
    }
  };

  const handleUSRsAdded = () => {
    setShowAddUSRsModal(false);
    fetchData();
  };

  const formatUSRToCustomFormat = (usr, segment) => {
    let usrText = `<segment_id=${segment.segment_id || segment.id}>\n`;
    usrText += `#${segment.text}\n`;
    
    // Group all info by index to ensure we have one row per concept/index
    const allIndices = new Set([
      ...usr.lexical_info.map(li => li.index),
      ...usr.dependency_info.map(di => di.index),
      ...usr.discourse_coref_info.map(dci => dci.index),
      ...usr.construction_info.map(ci => ci.index)
    ]);
    
    // Create a sorted array of indices
    const sortedIndices = Array.from(allIndices).sort((a, b) => a - b);
    
    sortedIndices.forEach(index => {
      // Find lexical info for this index
      const lex = usr.lexical_info.find(li => li.index === index) || {};
      
      // Format dependency info for this index
      const depInfo = usr.dependency_info
        .filter(d => d.index === index)
        .map(d => {
          if (d.head_index === null && d.relation === '-') return '-';
          return `${d.head_index || 'null'}:${d.relation}`;
        })
        .join(' ') || '-';
      
      // Format discourse/coref info for this index
      const corefInfo = usr.discourse_coref_info
        .filter(d => d.index === index)
        .map(d => {
          if (d.head_index === null && d.relation === '-') return '-';
          return `${d.head_index || 'null'}:${d.relation}`;
        })
        .join(' ') || '-';
      
      // Format construction info for this index
      const constInfo = usr.construction_info
        .filter(c => c.index === index)
        .map(c => {
          if (c.cxn_index === null && c.component_type === '-') return '-';
          return `${c.cxn_index || 'null'}:${c.component_type}`;
        })
        .join(' ') || '-';
      
      const scope = lex.scope || usr.sentence_type_info?.scope || '-';
      
      usrText += [
        lex.concept || 'Unknown',
        index,
        lex.semantic_category || '-',
        lex.morpho_semantic || '-',
        depInfo,
        corefInfo,
        lex.speakers_view || '-',
        scope,
        constInfo
      ].join('\t') + '\n';
    });
    
    if (usr.sentence_type && usr.sentence_type !== 'declarative') {
      usrText += `%${usr.sentence_type}\n`;
    }
    
    usrText += `</segment_id>`;
    return usrText;
  };

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? `${user.name} (${user.email})` : 'Unknown';
  };

  const toggleBatchSegmentSelection = (segmentId) => {
    setBatchSelectedSegments(prev => 
      prev.includes(segmentId)
        ? prev.filter(id => id !== segmentId)
        : [...prev, segmentId]
    );
  };

  const selectAllBatchSegments = () => {
    setBatchSelectedSegments(batchSegmentIds);
  };

  const clearBatchSelection = () => {
    setBatchSelectedSegments([]);
  };

  const handleBatchNavigation = (direction) => {
    const newIndex = batchIndex + direction;
    if (newIndex >= 0 && newIndex * BATCH_SIZE < allSegmentIds.length) {
      setBatchIndex(newIndex);
      updateBatchSegmentIds(allSegmentIds, newIndex);
      setBatchSelectedSegments([]);
    }
  };

  // For segments tab - bulk assignment
  const handleBulkAssignSegments = async () => {
    try {
      await axios.post('/admin/assign_segments_bulk', {
        segment_ids: batchSelectedSegments,
        annotator_id: bulkAnnotatorId
      });
      
      setShowBulkAssignModal(false);
      setBatchSelectedSegments([]);
      setBulkAnnotatorId("");
      fetchData();
      message.success(`Assigned ${batchSelectedSegments.length} segments successfully`);
    } catch (err) {
      setError("Failed to assign segments");
      console.error(err);
    }
  };

  // For segments tab - bulk review assignment
  const handleBulkReviewAssignSegments = async () => {
    try {
      await axios.post('/admin/assign_segments_bulk_review', {
        segment_ids: batchSelectedSegments,
        reviewer_id: bulkReviewerId
      });
      
      setShowBulkReviewAssignModal(false);
      setBatchSelectedSegments([]);
      setBulkReviewerId("");
      fetchData();
      message.success(`Assigned ${batchSelectedSegments.length} segments for review`);
    } catch (err) {
      setError("Failed to assign segments for review");
      console.error(err);
    }
  };

  // For USRs tab - single USR assignment
  const handleAssignUSR = async (segmentId, annotatorId, reviewerId, permissions) => {
    try {
      await axios.post('/admin/assign_segment', {
        segment_id: segmentId,
        annotator_id: annotatorId,
        reviewer_id: reviewerId,
        assign_lexical: permissions.lexical,
        assign_dependency: permissions.dependency,
        assign_discourse: permissions.discourse,
        assign_construction: permissions.construction
      });
      
      setShowUSRAssignModal(false);
      resetUSRAssignmentState();
      fetchData();
      message.success("USR assigned successfully");
    } catch (err) {
      setError("Failed to assign USR");
      console.error(err);
    }
  };

  // For USRs tab - multiple USRs assignment
  const handleAssignMultipleUSRs = async (segmentIds, annotatorId, reviewerId, permissions) => {
    try {
      await axios.post('/admin/assign_multiple_segments', {
        segment_ids: segmentIds,
        annotator_id: annotatorId,
        reviewer_id: reviewerId,
        assign_lexical: permissions.lexical,
        assign_dependency: permissions.dependency,
        assign_discourse: permissions.discourse,
        assign_construction: permissions.construction
      });
      
      setShowUSRBulkAssignModal(false);
      resetUSRAssignmentState();
      fetchData();
      message.success(`Assigned ${segmentIds.length} USRs successfully`);
    } catch (err) {
      setError("Failed to assign USRs");
      console.error(err);
    }
  };

  const resetUSRAssignmentState = () => {
    setSelectedUSRs([]);
    setUsrAnnotatorId("");
    setUsrReviewerId("");
    setUsrPermissions({
      lexical: false,
      dependency: false,
      discourse: false,
      construction: false
    });
    setSelectedSegmentId(null);
  };

  const handleFormatChange = (usr, segment, format) => {
    // You'll need to implement this based on how you want to display different formats
    switch (format) {
      case 'custom':
        return formatUSRToCustomFormat(usr, segment);
      case 'json':
        return JSON.stringify(usr, null, 2);
      case 'raw':
        return usr.raw_text || 'No raw data available';
      default:
        return formatUSRToCustomFormat(usr, segment);
    }
  };

  const toggleBulkSectionPermission = (section) => {
    setBulkSectionPermissions(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (loading) return (
    <div className="app-container">
      <Navbar />
      <div className="loading-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p className="loading-text">Loading chapter details...</p>
        </div>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="app-container">
      <Navbar />
      <div className="error-container">
        <div className="error-content">
          <div className="error-icon">⚠️</div>
          <h3 className="error-title">Something went wrong</h3>
          <p className="error-message">{error}</p>
          <button className="retry-btn" onClick={fetchData}>
            <span className="btn-icon">🔄</span>
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
  
  if (!project || !chapter) return (
    <div className="app-container">
      <Navbar />
    </div>
  );

  return (
    <div className="app-container">
      <Navbar />
      
      {/* Add Sentences Modal */}
      {showAddSentencesModal && (
        <AddSentencesModal
          projectId={projectId}
          chapterId={chapterId}
          onClose={() => setShowAddSentencesModal(false)}
          onSuccess={handleSentencesAdded}
        />
      )}

      {/* Add Segments Modal */}
      {showAddSegmentsModal && (
        <AddSegmentsModal
          projectId={projectId}
          chapterId={chapterId}
          onClose={() => setShowAddSegmentsModal(false)}
          onSuccess={handleSegmentsAdded}
        />
      )}

      {/* Add USRs Modal */}
      {showAddUSRsModal && (
        <AddUSRsModal
          projectId={projectId}
          chapterId={chapterId}
          onClose={() => setShowAddUSRsModal(false)}
          onSuccess={handleUSRsAdded}
        />
      )}

      {/* Bulk Assign Modal for Segments */}
      {showBulkAssignModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">Assign Segments in Batches</h3>
              <button 
                className="modal-close"
                onClick={() => setShowBulkAssignModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="batch-navigation">
                <button 
                  onClick={() => handleBatchNavigation(-1)}
                  disabled={batchIndex === 0}
                  className="nav-btn prev"
                >
                  <span>←</span> Previous
                </button>
                <div className="batch-info">
                  <span className="batch-current">Batch {batchIndex + 1}</span>
                  <span className="batch-total">of {Math.ceil(allSegmentIds.length / BATCH_SIZE)}</span>
                </div>
                <button 
                  onClick={() => handleBatchNavigation(1)}
                  disabled={(batchIndex + 1) * BATCH_SIZE >= allSegmentIds.length}
                  className="nav-btn next"
                >
                  Next <span>→</span>
                </button>
              </div>
              
              <div className="batch-segments">
                <div className="segments-header">
                  <h4>Select Segments</h4>
                  <div className="batch-actions">
                    <button onClick={selectAllBatchSegments} className="action-btn select">
                      Select All ({batchSegmentIds.length})
                    </button>
                    <button onClick={clearBatchSelection} className="action-btn clear">
                      Clear Selection
                    </button>
                  </div>
                </div>
                
                {batchSegmentIds.length > 0 ? (
                  <div className="segment-grid">
                    {batchSegmentIds.map(segmentId => {
                      const segment = sentences
                        .flatMap(s => s.segments || [])
                        .find(s => s.id === segmentId);
                      
                      return segment ? (
                        <div 
                          key={segmentId} 
                          className={`segment-item ${batchSelectedSegments.includes(segmentId) ? 'selected' : ''}`}
                          onClick={() => toggleBatchSegmentSelection(segmentId)}
                        >
                          <div className="segment-checkbox-container">
                            <input
                              type="checkbox"
                              checked={batchSelectedSegments.includes(segmentId)}
                              onChange={() => toggleBatchSegmentSelection(segmentId)}
                              className="modern-checkbox"
                            />
                          </div>
                          <div className="segment-info">
                            <div className="segment-text">{segment.text}</div>
                            <div className="segment-meta">ID: {segment.segment_id || segment.id}</div>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <div className="empty-batch">
                    <p>No segments available for assignment</p>
                  </div>
                )}
              </div>
              
              <div className="form-section">
                <div className="form-group">
                  <label className="form-label">Select Annotator</label>
                  <select 
                    value={bulkAnnotatorId}
                    onChange={(e) => setBulkAnnotatorId(e.target.value)}
                    className="modern-select"
                  >
                    <option value="">Choose an annotator...</option>
                    {users.filter(u => u.role === 'annotator').map(user => (
                      <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                onClick={() => setShowBulkAssignModal(false)}
                className="modal-btn secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleBulkAssignSegments}
                disabled={!bulkAnnotatorId || batchSelectedSegments.length === 0}
                className="modal-btn primary"
              >
                <span className="btn-icon">✓</span>
                Assign {batchSelectedSegments.length} Segments
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddSubsegmentModal && (
      <div className="modal-overlay">
        <div className="modal-container">
          <div className="modal-header">
            <h3 className="modal-title">Create Subsegment</h3>
            <button 
              className="modal-close"
              onClick={() => setShowAddSubsegmentModal(false)}
            >
              ×
            </button>
          </div>
          
          <div className="modal-body">
            {selectedSentenceForSubsegment && (
              <div className="sentence-context">
                <h4>Creating subsegment for sentence:</h4>
                <p className="context-text">{selectedSentenceForSubsegment.text}</p>
              </div>
            )}
            
            <div className="form-section">
              <div className="form-group">
                <label className="form-label">Segment ID *</label>
                <input
                  type="text"
                  value={newSubsegmentData.segment_id}
                  onChange={(e) => setNewSubsegmentData(prev => ({...prev, segment_id: e.target.value}))}
                  className="modern-input"
                  placeholder="Enter segment ID (e.g., Geo_nios_3ch_0001_1)"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Original Text *</label>
                <textarea
                  value={newSubsegmentData.text}
                  onChange={(e) => setNewSubsegmentData(prev => ({...prev, text: e.target.value}))}
                  className="modern-textarea"
                  rows="3"
                  placeholder="Enter the original text for the subsegment"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">WX Text</label>
                <textarea
                  value={newSubsegmentData.wxtext}
                  onChange={(e) => setNewSubsegmentData(prev => ({...prev, wxtext: e.target.value}))}
                  className="modern-textarea mono"
                  rows="2"
                  placeholder="Enter WX transliteration (optional)"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">English Text</label>
                <textarea
                  value={newSubsegmentData.englishtext}
                  onChange={(e) => setNewSubsegmentData(prev => ({...prev, englishtext: e.target.value}))}
                  className="modern-textarea"
                  rows="2"
                  placeholder="Enter English translation (optional)"
                />
              </div>
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              onClick={() => setShowAddSubsegmentModal(false)}
              className="modal-btn secondary"
            >
              Cancel
            </button>
            <button 
              onClick={handleCreateSubsegment}
              disabled={!newSubsegmentData.text.trim() || !newSubsegmentData.segment_id.trim()}
              className="modal-btn primary"
            >
              <span className="btn-icon">+</span>
              Create Subsegment
            </button>
          </div>
        </div>
      </div>
    )}


      {/* Bulk Review Assign Modal for Segments */}
      {showBulkReviewAssignModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">Assign Segments for Review</h3>
              <button 
                className="modal-close"
                onClick={() => setShowBulkReviewAssignModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="batch-navigation">
                <button 
                  onClick={() => handleBatchNavigation(-1)}
                  disabled={batchIndex === 0}
                  className="nav-btn prev"
                >
                  <span>←</span> Previous
                </button>
                <div className="batch-info">
                  <span className="batch-current">Batch {batchIndex + 1}</span>
                  <span className="batch-total">of {Math.ceil(allSegmentIds.length / BATCH_SIZE)}</span>
                </div>
                <button 
                  onClick={() => handleBatchNavigation(1)}
                  disabled={(batchIndex + 1) * BATCH_SIZE >= allSegmentIds.length}
                  className="nav-btn next"
                >
                  Next <span>→</span>
                </button>
              </div>
              
              <div className="batch-segments">
                <div className="segments-header">
                  <h4>Select Segments</h4>
                  <div className="batch-actions">
                    <button onClick={selectAllBatchSegments} className="action-btn select">
                      Select All ({batchSegmentIds.length})
                    </button>
                    <button onClick={clearBatchSelection} className="action-btn clear">
                      Clear Selection
                    </button>
                  </div>
                </div>
                
                {batchSegmentIds.length > 0 ? (
                  <div className="segment-grid">
                    {batchSegmentIds.map(segmentId => {
                      const segment = sentences
                        .flatMap(s => s.segments || [])
                        .find(s => s.id === segmentId);
                      
                      return segment ? (
                        <div 
                          key={segmentId} 
                          className={`segment-item ${batchSelectedSegments.includes(segmentId) ? 'selected' : ''}`}
                          onClick={() => toggleBatchSegmentSelection(segmentId)}
                        >
                          <div className="segment-checkbox-container">
                            <input
                              type="checkbox"
                              checked={batchSelectedSegments.includes(segmentId)}
                              onChange={() => toggleBatchSegmentSelection(segmentId)}
                              className="modern-checkbox"
                            />
                          </div>
                          <div className="segment-info">
                            <div className="segment-text">{segment.text}</div>
                            <div className="segment-meta">ID: {segment.segment_id || segment.id}</div>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <div className="empty-batch">
                    <p>No segments available for review assignment</p>
                  </div>
                )}
              </div>
              
              <div className="form-section">
                <div className="form-group">
                  <label className="form-label">Select Reviewer</label>
                  <select 
                    value={bulkReviewerId}
                    onChange={(e) => setBulkReviewerId(e.target.value)}
                    className="modern-select"
                  >
                    <option value="">Choose a reviewer...</option>
                    {users.filter(u => u.role === 'reviewer').map(user => (
                      <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                onClick={() => setShowBulkReviewAssignModal(false)}
                className="modal-btn secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleBulkReviewAssignSegments}
                disabled={!bulkReviewerId || batchSelectedSegments.length === 0}
                className="modal-btn primary"
              >
                <span className="btn-icon">✓</span>
                Assign {batchSelectedSegments.length} for Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Single USR Assignment Modal */}
      {showUSRAssignModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">Assign Single USR</h3>
              <button onClick={() => {
                setShowUSRAssignModal(false);
                resetUSRAssignmentState();
              }} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Select Segment</label>
                <select 
                  value={selectedSegmentId || ""}
                  onChange={(e) => setSelectedSegmentId(e.target.value)}
                  className="modern-select"
                >
                  <option value="">Choose a segment...</option>
                  {sentences.flatMap(s => s.segments || []).map(segment => (
                    <option key={segment.id} value={segment.id}>
                      {segment.segment_id || segment.id} - {segment.text.substring(0, 50)}...
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Select Annotator</label>
                <select 
                  value={usrAnnotatorId}
                  onChange={(e) => setUsrAnnotatorId(e.target.value)}
                  className="modern-select"
                >
                  <option value="">Choose an annotator...</option>
                  {users.filter(u => u.role === 'annotator').map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Select Reviewer (Optional)</label>
                <select 
                  value={usrReviewerId}
                  onChange={(e) => setUsrReviewerId(e.target.value)}
                  className="modern-select"
                >
                  <option value="">Choose a reviewer...</option>
                  {users.filter(u => u.role === 'reviewer').map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Assign Tabs</label>
                <div className="permission-grid">
                  {['lexical', 'dependency', 'discourse', 'construction'].map(section => (
                    <div
                      key={section}
                      onClick={() => setUsrPermissions(prev => ({
                        ...prev,
                        [section]: !prev[section]
                      }))}
                      className={`permission-card ${usrPermissions[section] ? 'active' : ''}`}
                    >
                      <div className="permission-icon">
                        {section === 'lexical' && '📝'}
                        {section === 'dependency' && '🔗'}
                        {section === 'discourse' && '💬'}
                        {section === 'construction' && '🏗️'}
                      </div>
                      <span className="permission-label">{section.charAt(0).toUpperCase() + section.slice(1)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => {
                setShowUSRAssignModal(false);
                resetUSRAssignmentState();
              }} className="modal-btn secondary">
                Cancel
              </button>
              <button 
                onClick={() => handleAssignUSR(
                  selectedSegmentId, 
                  usrAnnotatorId, 
                  usrReviewerId, 
                  usrPermissions
                )}
                disabled={!selectedSegmentId || !usrAnnotatorId}
                className="modal-btn primary"
              >
                Assign USR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk USR Assignment Modal */}
      {showUSRBulkAssignModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">Assign Multiple USRs</h3>
              <button onClick={() => {
                setShowUSRBulkAssignModal(false);
                resetUSRAssignmentState();
              }} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              <div className="batch-segments">
                <div className="segments-header">
                  <h4>Select Segments with USRs</h4>
                  <div className="batch-actions">
                    <button onClick={() => setSelectedUSRs(allSegmentIds)} className="action-btn select">
                      Select All ({allSegmentIds.length})
                    </button>
                    <button onClick={() => setSelectedUSRs([])} className="action-btn clear">
                      Clear Selection
                    </button>
                  </div>
                </div>
                
                <div className="segment-grid">
                  {allSegmentIds.map(segmentId => {
                    const segment = sentences
                      .flatMap(s => s.segments || [])
                      .find(s => s.id === segmentId);
                    
                    return segment && segment.usrs && segment.usrs.length > 0 ? (
                      <div 
                        key={segmentId} 
                        className={`segment-item ${selectedUSRs.includes(segmentId) ? 'selected' : ''}`}
                        onClick={() => setSelectedUSRs(prev => 
                          prev.includes(segmentId)
                            ? prev.filter(id => id !== segmentId)
                            : [...prev, segmentId]
                        )}
                      >
                        <div className="segment-checkbox-container">
                          <input
                            type="checkbox"
                            checked={selectedUSRs.includes(segmentId)}
                            onChange={() => setSelectedUSRs(prev => 
                              prev.includes(segmentId)
                                ? prev.filter(id => id !== segmentId)
                                : [...prev, segmentId]
                            )}
                            className="modern-checkbox"
                          />
                        </div>
                        <div className="segment-info">
                          <div className="segment-text">{segment.text}</div>
                          <div className="segment-meta">
                            ID: {segment.segment_id || segment.id} - {segment.usrs.length} USR(s)
                          </div>
                        </div>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
              
              <div className="form-section">
                <div className="form-group">
                  <label className="form-label">Select Annotator</label>
                  <select 
                    value={usrAnnotatorId}
                    onChange={(e) => setUsrAnnotatorId(e.target.value)}
                    className="modern-select"
                  >
                    <option value="">Choose an annotator...</option>
                    {users.filter(u => u.role === 'annotator').map(user => (
                      <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Select Reviewer (Optional)</label>
                  <select 
                    value={usrReviewerId}
                    onChange={(e) => setUsrReviewerId(e.target.value)}
                    className="modern-select"
                  >
                    <option value="">Choose a reviewer...</option>
                    {users.filter(u => u.role === 'reviewer').map(user => (
                      <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Assign Tabs</label>
                  <div className="permission-grid">
                    {['lexical', 'dependency', 'discourse', 'construction'].map(section => (
                      <div
                        key={section}
                        onClick={() => setUsrPermissions(prev => ({
                          ...prev,
                          [section]: !prev[section]
                        }))}
                        className={`permission-card ${usrPermissions[section] ? 'active' : ''}`}
                      >
                        <div className="permission-icon">
                          {section === 'lexical' && '📝'}
                          {section === 'dependency' && '🔗'}
                          {section === 'discourse' && '💬'}
                          {section === 'construction' && '🏗️'}
                        </div>
                        <span className="permission-label">{section.charAt(0).toUpperCase() + section.slice(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={() => {
                setShowUSRBulkAssignModal(false);
                resetUSRAssignmentState();
              }} className="modal-btn secondary">
                Cancel
              </button>
              <button 
                onClick={() => handleAssignMultipleUSRs(
                  selectedUSRs, 
                  usrAnnotatorId, 
                  usrReviewerId, 
                  usrPermissions
                )}
                disabled={!usrAnnotatorId || selectedUSRs.length === 0}
                className="modal-btn primary"
              >
                Assign {selectedUSRs.length} USRs
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-container">
        <div className="page-header">
          <div className="breadcrumb">
            <Link to="/admin/projects" className="breadcrumb-link">
              <span className="breadcrumb-icon">🏠</span>
              Projects
            </Link>
            <span className="breadcrumb-separator">/</span>
            <Link to={`/admin/project/${projectId}`} className="breadcrumb-link">
              {project?.name || 'Project'}
            </Link>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">Chapter {chapter?.chapter_number}</span>
          </div>
          
          <div className="header-content">
            <div className="header-title-section">
              <h1 className="page-title">
                <span className="title-icon">📄</span>
                Chapter {chapter?.chapter_number}: {chapter?.title || 'Untitled'}
              </h1>
              <p className="page-subtitle">
                Project: <strong>{project?.name}</strong> • 
                Language: <strong>{project?.language}</strong> • 
                Sentences: <strong>{sentences.length}</strong>
              </p>
            </div>
            
          </div>
        </div>

        <div className="search-container">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="search-clear"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="tabs-container">
          <div className="tabs-header">
            <div className="tabs-navigation">
              <button
                className={`tab-button ${activeTab === 'sentences' ? 'active' : ''}`}
                onClick={() => setActiveTab('sentences')}
              >
                <span className="tab-icon">📝</span>
                Sentences
                <span className="tab-count">{sentences.length}</span>
              </button>
              <button
                className={`tab-button ${activeTab === 'segments' ? 'active' : ''}`}
                onClick={() => setActiveTab('segments')}
              >
                <span className="tab-icon">🔤</span>
                Segments
                <span className="tab-count">
                  {sentences.reduce((total, sentence) => total + (sentence.segments?.length || 0), 0)}
                </span>
              </button>
              <button
                className={`tab-button ${activeTab === 'usrs' ? 'active' : ''}`}
                onClick={() => setActiveTab('usrs')}
              >
                <span className="tab-icon">📊</span>
                USRs
                <span className="tab-count">
                  {sentences.reduce((total, sentence) => 
                    total + (sentence.segments?.reduce((segTotal, segment) => 
                      segTotal + (segment.usrs?.length || 0), 0) || 0), 0)}
                </span>
              </button>
            </div>
            
            <div className="tabs-actions">
              {activeTab === 'sentences' && (
                <button
                  onClick={() => setShowAddSentencesModal(true)}
                  className="primary-btn"
                >
                  <span className="btn-icon">+</span>
                  Add Sentences
                </button>
              )}
              {activeTab === 'segments' && (
                <div className="action-group">
                  <button
                    onClick={() => {
                      setBatchIndex(0);
                      updateBatchSegmentIds(allSegmentIds, 0);
                      setBatchSelectedSegments([]);
                      setShowBulkAssignModal(true);
                    }}
                    className="primary-btn"
                  >
                    <span className="btn-icon">👥</span>
                    Assign Segments (Bulk)
                  </button>
                  <button
                    onClick={() => {
                      setBatchIndex(0);
                      updateBatchSegmentIds(allSegmentIds, 0);
                      setBatchSelectedSegments([]);
                      setShowBulkReviewAssignModal(true);
                    }}
                    className="secondary-btn"
                  >
                    <span className="btn-icon">📋</span>
                    Assign for Review (Bulk)
                  </button>
                  <button
                    onClick={() => setShowAddSegmentsModal(true)}
                    className="primary-btn outline"
                  >
                    <span className="btn-icon">+</span>
                    Add Segments
                  </button>
                </div>
              )}
              {activeTab === 'usrs' && (
                <div className="action-group">
                  <button
                    onClick={() => setShowUSRBulkAssignModal(true)}
                    className="primary-btn"
                  >
                    <span className="btn-icon">👥</span>
                    Assign USRs (Bulk)
                  </button>
                  <button
                    onClick={() => setShowUSRAssignModal(true)}
                    className="secondary-btn"
                  >
                    <span className="btn-icon">📋</span>
                    Assign Single USR
                  </button>
                  <button
                    onClick={() => setShowAddUSRsModal(true)}
                    className="primary-btn outline"
                  >
                    <span className="btn-icon">+</span>
                    Add USRs
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <div className="tab-content">
            {activeTab === 'sentences' && (
              <div className="sentences-panel">
                <div className="panel-header">
                  <h2 className="panel-title">Sentences</h2>
                  <p className="panel-subtitle">
                    Manage sentences in this chapter. Click on a sentence to view its segments.
                  </p>
                </div>
                
                {filterContentBySearch(sentences).length > 0 ? (
                  <div className="sentences-grid">
                    {filterContentBySearch(sentences).map(sentence => (
                      <div key={sentence.id} className="sentence-card">
                        <div className="sentence-header">
                          <div className="sentence-id">
                            <span className="id-label">ID:</span>
                            <span className="id-value">{sentence.sentence_id || sentence.id}</span>
                          </div>
                          <div className="sentence-actions">
                            <button 
                              onClick={() => handleAddSubsegment(sentence)}
                              className="icon-btn"
                              title="Add sub-segment"
                            >
                              <span className="btn-icon">+</span>
                            </button>
                          </div>
                        </div>
                        
                        <div className="sentence-content">
                          <div className="sentence-text">
                            {sentence.text}
                          </div>
                          {sentence.wxtext && (
                            <div className="sentence-wx mono">
                              {sentence.wxtext}
                            </div>
                          )}
                          {sentence.englishtext && (
                            <div className="sentence-english">
                              {sentence.englishtext}
                            </div>
                          )}
                        </div>
                        
                        <div className="sentence-footer">
                          <div className="sentence-meta">
                            <span className="meta-item">
                              <span className="meta-icon">🔤</span>
                              {sentence.segments?.length || 0} segments
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">📝</div>
                    <h3 className="empty-title">No sentences found</h3>
                    <p className="empty-message">
                      {searchQuery 
                        ? "No sentences match your search criteria. Try a different search term."
                        : "This chapter doesn't have any sentences yet. Add some to get started."
                      }
                    </p>
                    {!searchQuery && (
                      <button
                        onClick={() => setShowAddSentencesModal(true)}
                        className="primary-btn"
                      >
                        <span className="btn-icon">+</span>
                        Add Sentences
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'segments' && (
              <div className="segments-panel">
                <div className="panel-header">
                  <h2 className="panel-title">Segments</h2>
                  <p className="panel-subtitle">
                    Manage segments and their assignments. Segments are parts of sentences that can be assigned to annotators.
                  </p>
                </div>
                
                {sentences.some(s => s.segments && s.segments.length > 0) ? (
                  <div className="segments-container">
                    {filterContentBySearch(sentences).map(sentence => (
                      sentence.segments && sentence.segments.length > 0 && (
                        <div key={sentence.id} className="sentence-with-segments">
                          <div className="sentence-header">
                            <h3 className="sentence-title">
                              Sentence: {sentence.sentence_id || sentence.id}
                            </h3>
                            <div className="sentence-text-preview">
                              {sentence.text.substring(0, 100)}
                              {sentence.text.length > 100 ? '...' : ''}
                            </div>
                          </div>
                          
                          <div className="segments-list">
                            {sentence.segments.map(segment => (
                              <div 
                                key={segment.id} 
                                id={`segment-${segment.id}`}
                                className={`segment-card ${highlightedSegment === segment.id ? 'highlighted' : ''}`}
                              >
                                <div className="segment-header">
                                  <div className="segment-id">
                                    <span className="id-label">Segment ID:</span>
                                    <span className="id-value">{segment.segment_id || segment.id}</span>
                                  </div>
                                  <div className="segment-actions">
                                    {editingSegment === segment.id ? (
                                      <>
                                        <button 
                                          onClick={handleSaveSegmentEdit}
                                          className="icon-btn success"
                                          title="Save changes"
                                        >
                                          <span className="btn-icon">✓</span>
                                        </button>
                                        <button 
                                          onClick={handleCancelEdit}
                                          className="icon-btn danger"
                                          title="Cancel"
                                        >
                                          <span className="btn-icon">×</span>
                                        </button>
                                      </>
                                    ) : (
                                      <button 
                                        onClick={() => handleEditSegment(segment)}
                                        className="icon-btn"
                                        title="Edit segment"
                                      >
                                        <span className="btn-icon">✏️</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="segment-content">
                                  {editingSegment === segment.id ? (
                                    <div className="edit-form">
                                      <div className="form-group">
                                        <label className="form-label">Segment ID</label>
                                        <input
                                          type="text"
                                          value={editSegmentData.segment_id}
                                          onChange={(e) => setEditSegmentData(prev => ({...prev, segment_id: e.target.value}))}
                                          className="modern-input"
                                        />
                                      </div>
                                      <div className="form-group">
                                        <label className="form-label">Text</label>
                                        <textarea
                                          value={editSegmentData.text}
                                          onChange={(e) => setEditSegmentData(prev => ({...prev, text: e.target.value}))}
                                          className="modern-textarea"
                                          rows="2"
                                        />
                                      </div>
                                      <div className="form-group">
                                        <label className="form-label">WX Text</label>
                                        <textarea
                                          value={editSegmentData.wxtext}
                                          onChange={(e) => setEditSegmentData(prev => ({...prev, wxtext: e.target.value}))}
                                          className="modern-textarea mono"
                                          rows="2"
                                        />
                                      </div>
                                      <div className="form-group">
                                        <label className="form-label">English Text</label>
                                        <textarea
                                          value={editSegmentData.englishtext}
                                          onChange={(e) => setEditSegmentData(prev => ({...prev, englishtext: e.target.value}))}
                                          className="modern-textarea"
                                          rows="2"
                                        />
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <div className="segment-text">
                                        {segment.text}
                                      </div>
                                      {segment.wxtext && (
                                        <div className="segment-wx mono">
                                          {segment.wxtext}
                                        </div>
                                      )}
                                      {segment.englishtext && (
                                        <div className="segment-english">
                                          {segment.englishtext}
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                                
                                <div className="segment-footer">
                                  <div className="segment-meta">
                                    <span className="meta-item">
                                      <span className="meta-icon">📊</span>
                                      {segment.usrs?.length || 0} USRs
                                    </span>
                                  </div>
                                  
                                  {segment.assignments && segment.assignments.length > 0 && (
                                    <div className="assignments-info">
                                      <div className="assignments-title">Assignments:</div>
                                      <div className="assignments-list">
                                        {segment.assignments.map(assignment => (
                                          <div key={assignment.id} className="assignment-item">
                                            <span className="assignment-role">Annotator:</span>
                                            <span className="assignment-user">{assignment.annotator_name || 'Unknown'}</span>
                                            {assignment.reviewer_name && (
                                              <>
                                                <span className="assignment-role">Reviewer:</span>
                                                <span className="assignment-user">{assignment.reviewer_name}</span>
                                              </>
                                            )}
                                            {assignment.assigned_tabs && (
                                              <span className="assignment-tabs">
                                                ({assignment.assigned_tabs})
                                              </span>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">🔤</div>
                    <h3 className="empty-title">No segments found</h3>
                    <p className="empty-message">
                      {searchQuery 
                        ? "No segments match your search criteria. Try a different search term."
                        : "This chapter doesn't have any segments yet. Add some to get started."
                      }
                    </p>
                    {!searchQuery && (
                      <button
                        onClick={() => setShowAddSegmentsModal(true)}
                        className="primary-btn"
                      >
                        <span className="btn-icon">+</span>
                        Add Segments
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'usrs' && (
              <div className="usrs-panel">
                <div className="panel-header">
                  <h2 className="panel-title">USRs Management</h2>
                  <p className="panel-subtitle">
                    View and manage Underlying Semantic Representations (USRs) for each segment.
                  </p>
                </div>
                
                {sentences.some(s => s.segments?.some(seg => seg.usrs && seg.usrs.length > 0)) ? (
                  <div className="usrs-container">
                    {filterContentBySearch(sentences).map(sentence => (
                      sentence.segments && sentence.segments.some(seg => seg.usrs && seg.usrs.length > 0) && (
                        <div key={sentence.id} className="sentence-with-usrs">
                          <div className="sentence-header">
                            <h3 className="sentence-title">
                              Sentence: {sentence.sentence_id || sentence.id}
                            </h3>
                            <div className="sentence-text-preview">
                              {sentence.text.substring(0, 100)}
                              {sentence.text.length > 100 ? '...' : ''}
                            </div>
                          </div>
                          
                          <div className="usrs-list">
                            {sentence.segments.map(segment => (
                              segment.usrs && segment.usrs.length > 0 && (
                                <div key={segment.id} className="segment-with-usrs">
                                  <div className="segment-header">
                                    <h4 className="segment-title">
                                      Segment: {segment.segment_id || segment.id}
                                    </h4>
                                    <div className="segment-text-preview">
                                      {segment.text}
                                    </div>
                                  </div>
                                  
                                  <div className="usrs-cards">
                                    {segment.usrs.map(usr => (
                                      <div key={usr.id} className="usr-card">
                                        <div className="usr-header">
                                          <div className="usr-id">
                                            <span className="id-label">USR ID:</span>
                                            <span className="id-value">{usr.id}</span>
                                          </div>
                                          <div className="usr-status">
                                            <span className={`status-badge ${usr.status}`}>
                                              {usr.status}
                                            </span>
                                          </div>
                                        </div>
                                        
                                        <div className="usr-content">
                                          <div className="usr-format-selector">
                                            <span className="format-label">View as:</span>
                                            <select 
                                              className="format-select"
                                              onChange={(e) => handleFormatChange(usr, segment, e.target.value)}
                                            >
                                              <option value="custom">Custom Format</option>
                                              <option value="json">JSON Format</option>
                                              <option value="raw">Raw Data</option>
                                            </select>
                                          </div>
                                          
                                          <div className="usr-data">
                                            <pre className="usr-text">
                                              {formatUSRToCustomFormat(usr, segment)}
                                            </pre>
                                          </div>
                                        </div>
                                        
                                        <div className="usr-footer">
                                          <div className="usr-meta">
                                            <span className="meta-item">
                                              <span className="meta-icon">👤</span>
                                              Created by: {usr.created_by_name || 'Unknown'}
                                            </span>
                                            <span className="meta-item">
                                              <span className="meta-icon">📅</span>
                                              {usr.created_at ? new Date(usr.created_at).toLocaleDateString() : 'Invalid Date'}
                                            </span>
                                          </div>
                                          
                                          {usr.assignments && usr.assignments.length > 0 && (
                                            <div className="assignments-info">
                                              <div className="assignments-title">Assigned to:</div>
                                              <div className="assignments-list">
                                                {usr.assignments.map(assignment => (
                                                  <div key={assignment.id} className="assignment-item">
                                                    <span className="assignment-role">{assignment.role}:</span>
                                                    <span className="assignment-user">
                                                      {assignment.annotator_name || getUserName(assignment.user_id)}
                                                    </span>
                                                  </div>
                                                ))}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )
                            ))}
                          </div>
                        </div>
                      )
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">📊</div>
                    <h3 className="empty-title">No USRs found</h3>
                    <p className="empty-message">
                      {searchQuery 
                        ? "No USRs match your search criteria. Try a different search term."
                        : "This chapter doesn't have any USRs yet. Add some to get started."
                      }
                    </p>
                    {!searchQuery && (
                      <button
                        onClick={() => setShowAddUSRsModal(true)}
                        className="primary-btn"
                      >
                        <span className="btn-icon">+</span>
                        Add USRs
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChapterDetailsPage;