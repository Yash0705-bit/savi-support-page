import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from "../../components/Navbar";
import { 
  FiCheck, FiX, FiEdit, FiTrash2, 
  FiSave, FiArrowLeft, FiSend, FiAlertTriangle,
  FiSearch
} from "react-icons/fi";

const SegmentValidation = () => {
  const navigate = useNavigate();
  
  // State management
  const [segments, setSegments] = useState([]);
  const [filteredSegments, setFilteredSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSegment, setEditingSegment] = useState(null);
  const [originalSegment, setOriginalSegment] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // NEW: per-sentence feedback storage: { [segmentId]: { [sentenceIndex]: "feedback text" } }
  const [feedbackBySegment, setFeedbackBySegment] = useState({});
  // NEW: track submitting state per sentence (key: `${segmentId}_${index}`)
  const [submittingFeedback, setSubmittingFeedback] = useState({});

  const styles = {
    container: {
      padding: '2rem',
      margin: '0 auto',
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      width: '100%',
      boxSizing: 'border-box'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '2rem',
      paddingBottom: '1rem',
      borderBottom: '1px solid #e2e8f0'
    },
    title: {
      fontSize: '2rem',
      fontWeight: '700',
      color: '#1e293b',
      margin: 0
    },
    backButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      backgroundColor: '#e2e8f0',
      color: '#475569',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontWeight: '500',
      textDecoration: 'none',
      '&:hover': {
        backgroundColor: '#cbd5e1'
      }
    },
    filters: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '2rem',
      alignItems: 'center'
    },
    searchInput: {
      padding: '0.5rem 1rem',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '1rem',
      width: '300px'
    },
    filterSelect: {
      padding: '0.5rem 1rem',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '1rem',
      backgroundColor: 'white'
    },
    segmentList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem'
    },
    segmentCard: {
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '1.5rem',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e2e8f0',
      borderLeft: '4px solid #3b82f6'
    },
    validatedCard: {
      borderLeft: '4px solid #10b981'
    },
    pendingCard: {
      borderLeft: '4px solid #f59e0b'
    },
    segmentHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '1rem'
    },
    segmentId: {
      fontSize: '1.1rem',
      fontWeight: '600',
      color: '#475569'
    },
    statusBadge: {
      padding: '0.25rem 0.75rem',
      borderRadius: '20px',
      fontSize: '0.875rem',
      fontWeight: '500'
    },
    statusValidated: {
      backgroundColor: '#dcfce7',
      color: '#16a34a'
    },
    statusPending: {
      backgroundColor: '#fef3c7',
      color: '#d97706'
    },
    statusInProgress: {
      backgroundColor: '#dbeafe',
      color: '#1d4ed8'
    },
    segmentActions: {
      display: 'flex',
      gap: '0.5rem'
    },
    actionButton: {
      padding: '0.5rem',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    editButton: {
      backgroundColor: '#dbeafe',
      color: '#1d4ed8',
      '&:hover': {
        backgroundColor: '#bfdbfe'
      }
    },
    deleteButton: {
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      '&:hover': {
        backgroundColor: '#fecaca'
      }
    },
    validateButton: {
      backgroundColor: '#dcfce7',
      color: '#16a34a',
      '&:hover': {
        backgroundColor: '#bbf7d0'
      }
    },
    segmentContent: {
      marginBottom: '1rem'
    },
    textRow: {
      display: 'flex',
      marginBottom: '0.5rem'
    },
    label: {
      width: '120px',
      fontWeight: '500',
      color: '#475569'
    },
    value: {
      flex: 1,
      color: '#1e293b'
    },
    editInput: {
      flex: 1,
      padding: '0.5rem',
      border: '1px solid #d1d5db',
      borderRadius: '4px',
      fontSize: '1rem'
    },
    editActions: {
      display: 'flex',
      gap: '0.5rem',
      justifyContent: 'flex-end',
      marginTop: '1rem'
    },
    saveButton: {
      padding: '0.5rem 1rem',
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    cancelButton: {
      padding: '0.5rem 1rem',
      backgroundColor: '#e5e7eb',
      color: '#374151',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    addSubsegmentButton: {
      padding: '0.5rem 1rem',
      backgroundColor: '#6366f1',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginTop: '1rem'
    },
    subsegmentForm: {
      backgroundColor: '#f1f5f9',
      padding: '1rem',
      borderRadius: '6px',
      marginTop: '1rem'
    },
    formGroup: {
      marginBottom: '1rem'
    },
    formLabel: {
      display: 'block',
      marginBottom: '0.25rem',
      fontWeight: '500'
    },
    formInput: {
      width: '100%',
      padding: '0.5rem',
      border: '1px solid #d1d5db',
      borderRadius: '4px',
      fontSize: '1rem'
    },
    formActions: {
      display: 'flex',
      gap: '0.5rem',
      justifyContent: 'flex-end'
    },
    feedbackSection: {
      marginTop: '2rem',
      padding: '1.5rem',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e2e8f0'
    },
    feedbackTitle: {
      fontSize: '1.25rem',
      fontWeight: '600',
      marginBottom: '1rem',
      color: '#1e293b'
    },
    feedbackTextarea: {
      width: '100%',
      minHeight: '100px',
      padding: '0.75rem',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '1rem',
      marginBottom: '1rem',
      resize: 'vertical'
    },
    submitFeedbackButton: {
      padding: '0.75rem 1.5rem',
      backgroundColor: '#f59e0b',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontWeight: '500'
    },
    notificationBadge: {
      position: 'absolute',
      top: '-5px',
      right: '-5px',
      backgroundColor: '#ef4444',
      color: 'white',
      borderRadius: '50%',
      width: '20px',
      height: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.75rem',
      fontWeight: 'bold'
    },
    emptyState: {
      textAlign: 'center',
      padding: '3rem',
      color: '#64748b'
    }
  };

  // Fetch all segments assigned to the current user
  useEffect(() => {
    const fetchMySegments = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        const response = await axios.get(
          `http://localhost:5000/api/annotator/my_segments`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        
        setSegments(response.data);
        setFilteredSegments(response.data);
      } catch (error) {
        console.error('Error fetching segments:', error);
        if (error.response) {
          console.error('Response status:', error.response.status);
          console.error('Response data:', error.response.data);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMySegments();
  }, []);

  // Filter segments based on search term and status
  useEffect(() => {
    let filtered = segments;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(segment =>
        (segment.segment_id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (segment.text || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (segment.wxtext || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (segment.englishtext || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(segment => 
        segment.annotation_status === statusFilter
      );
    }
    
    setFilteredSegments(filtered);
  }, [searchTerm, statusFilter, segments]);

  // Start editing a segment
  const handleEditSegment = (segment) => {
    setEditingSegment(segment.id);
    setOriginalSegment({...segment});
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingSegment(null);
    // Restore original values if needed
    if (originalSegment) {
      const updatedSegments = segments.map(seg => 
        seg.id === originalSegment.id ? originalSegment : seg
      );
      setSegments(updatedSegments);
    }
  };

  // Save edited segment
  const handleSaveSegment = async (segmentId) => {
    try {
      const token = localStorage.getItem('token');
      const segmentToUpdate = segments.find(seg => seg.id === segmentId);
      
      await axios.put(
        `http://localhost:5000/api/annotator/segment/${segmentId}`,
        {
          text: segmentToUpdate.text,
          wxtext: segmentToUpdate.wxtext,
          englishtext: segmentToUpdate.englishtext
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setEditingSegment(null);
      setOriginalSegment(null);
      
      // Refresh segments to get updated data
      const response = await axios.get(
        `http://localhost:5000/api/annotator/my_segments`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setSegments(response.data);
      
      // Notify admin about the correction
      await notifyAdminAboutCorrection(segmentToUpdate);
      
    } catch (error) {
      console.error('Error updating segment:', error);
      alert('Failed to update segment. Please try again.');
    }
  };

  // Notify admin about segment correction
  const notifyAdminAboutCorrection = async (segment) => {
    try {
      const token = localStorage.getItem('token');
      
      await axios.post(
        `http://localhost:5000/api/annotator/segment/${segment.id}/feedback`,
        {
          feedback_type: 'correction',
          feedback_text: `Segment ${segment.segment_id} has been corrected by the annotator.`
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Add to local notifications
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: `Admin notified about correction to segment ${segment.segment_id}`,
        type: 'success'
      }]);
      
    } catch (error) {
      console.error('Error notifying admin:', error);
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: 'Failed to notify admin about correction',
        type: 'error'
      }]);
    }
  };

  // Delete a segment
  const handleDeleteSegment = async (segmentId) => {
    if (!window.confirm('Are you sure you want to delete this segment?')) return;
    
    try {
      const token = localStorage.getItem('token');
      
      await axios.delete(
        `http://localhost:5000/api/annotator/segment/${segmentId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Remove from local state
      setSegments(segments.filter(seg => seg.id !== segmentId));
      
      // Notify admin about deletion
      const deletedSegment = segments.find(seg => seg.id === segmentId);
      await notifyAdminAboutDeletion(deletedSegment);
      
    } catch (error) {
      console.error('Error deleting segment:', error);
      alert('Failed to delete segment. Please try again.');
    }
  };

  // Notify admin about segment deletion
  const notifyAdminAboutDeletion = async (segment) => {
    try {
      const token = localStorage.getItem('token');
      
      await axios.post(
        `http://localhost:5000/api/annotator/segment/${segment.id}/feedback`,
        {
          feedback_type: 'deletion',
          feedback_text: `Segment ${segment.segment_id} has been deleted by the annotator.`
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Add to local notifications
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: `Admin notified about deletion of segment ${segment.segment_id}`,
        type: 'success'
      }]);
      
    } catch (error) {
      console.error('Error notifying admin:', error);
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: 'Failed to notify admin about deletion',
        type: 'error'
      }]);
    }
  };

  // Validate a segment
  const handleValidateSegment = async (segmentId) => {
    try {
      const token = localStorage.getItem('token');
      const segment = segments.find(seg => seg.id === segmentId);
      
      // Update segment status to validated
      await axios.put(
        `http://localhost:5000/api/annotator/segment/${segmentId}/validate`,
        { action: 'edit' },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Refresh segments to get updated status
      const response = await axios.get(
        `http://localhost:5000/api/annotator/my_segments`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setSegments(response.data);
      
      // Notify admin about validation
      await notifyAdminAboutValidation(segment);
      
    } catch (error) {
      console.error('Error validating segment:', error);
      alert('Failed to validate segment. Please try again.');
    }
  };

  // Notify admin about segment validation
  const notifyAdminAboutValidation = async (segment) => {
    try {
      const token = localStorage.getItem('token');
      
      await axios.post(
        `http://localhost:5000/api/annotator/segment/${segment.id}/feedback`,
        {
          feedback_type: 'validation',
          feedback_text: `Segment ${segment.segment_id} has been validated by the annotator.`
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      // Add to local notifications
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: `Admin notified about validation of segment ${segment.segment_id}`,
        type: 'success'
      }]);
      
    } catch (error) {
      console.error('Error notifying admin:', error);
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: 'Failed to notify admin about validation',
        type: 'error'
      }]);
    }
  };

  // Update segment field during editing
  const updateSegmentField = (segmentId, field, value) => {
    setSegments(segments.map(segment => 
      segment.id === segmentId ? { ...segment, [field]: value } : segment
    ));
  };

  // Handle feedback submission (general)
  const handleSubmitFeedback = async (segmentId) => {
    try {
      const token = localStorage.getItem('token');
      
      await axios.post(
        `http://localhost:5000/api/annotator/segment/${segmentId}/feedback`,
        {
          feedback_type: 'general',
          feedback_text: feedback
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setFeedback('');
      alert('Feedback submitted successfully!');
      
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    }
  };

  // >>> NEW: Sentence splitting helper
  const splitIntoSentences = (text) => {
    if (!text) return [];
    // Splits on sentence enders: . ? ! and Devanagari danda '।'
    const matches = text.match(/[^.!?।]+[.!?।]*/g);
    if (!matches) return [text.trim()];
    return matches.map(s => s.trim()).filter(Boolean);
  };

  // >>> NEW: handle local change for a sentence feedback
  const handleSentenceFeedbackChange = (segmentId, index, value) => {
    setFeedbackBySegment(prev => ({
      ...prev,
      [segmentId]: {
        ...(prev[segmentId] || {}),
        [index]: value
      }
    }));
  };

  // >>> NEW: submit single sentence feedback
  const submitSentenceFeedback = async (segmentId, index, sentenceText) => {
    const token = localStorage.getItem('token');
    const text = (feedbackBySegment[segmentId] || {})[index] || '';

    if (!text.trim()) {
      alert('Please type feedback before submitting this sentence.');
      return;
    }

    const key = `${segmentId}_${index}`;
    setSubmittingFeedback(prev => ({ ...prev, [key]: true }));

    try {
      await axios.post(
        `http://localhost:5000/api/annotator/segment/${segmentId}/feedback`,
        {
          feedback_type: 'sentence',
          feedback_text: text,
          sentence_index: index,
          sentence_text: sentenceText
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: `Feedback saved for sentence ${index + 1}`,
        type: 'success'
      }]);

      // clear that sentence feedback only
      setFeedbackBySegment(prev => {
        const next = { ...prev };
        if (next[segmentId]) {
          const copy = { ...next[segmentId] };
          delete copy[index];
          if (Object.keys(copy).length === 0) {
            delete next[segmentId];
          } else {
            next[segmentId] = copy;
          }
        }
        return next;
      });

    } catch (error) {
      console.error('Error submitting sentence feedback:', error);
      setNotifications(prev => [...prev, {
        id: Date.now(),
        message: `Failed to submit feedback for sentence ${index + 1}`,
        type: 'error'
      }]);
    } finally {
      setSubmittingFeedback(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  // >>> NEW: submit all non-empty sentence feedbacks for a segment (sequentially)
  const submitAllSegmentFeedback = async (segmentId, sentences) => {
    const feedbacks = feedbackBySegment[segmentId] || {};
    const entries = Object.entries(feedbacks).sort((a,b) => Number(a[0]) - Number(b[0]));
    for (const [indexStr, fbText] of entries) {
      const idx = Number(indexStr);
      if (fbText && fbText.trim()) {
        const sentenceText = sentences[idx] || '';
        // eslint-disable-next-line no-await-in-loop
        await submitSentenceFeedback(segmentId, idx, sentenceText);
      }
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Validated':
        return { ...styles.statusBadge, ...styles.statusValidated };
      case 'In Progress':
        return { ...styles.statusBadge, ...styles.statusInProgress };
      default:
        return { ...styles.statusBadge, ...styles.statusPending };
    }
  };

  const getCardStyle = (status) => {
    switch (status) {
      case 'Validated':
        return { ...styles.segmentCard, ...styles.validatedCard };
      case 'In Progress':
        return { ...styles.segmentCard, ...styles.segmentCard };
      default:
        return { ...styles.segmentCard, ...styles.pendingCard };
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
        <Navbar />
        <div style={styles.container}>
          <div>Loading your assigned segments...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <Navbar />
      
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <button 
              onClick={() => navigate(-1)} 
              style={styles.backButton}
            >
              <FiArrowLeft size={16} /> Back
            </button>
            <h1 style={styles.title}>My Assigned Segments</h1>
            <p>Manage and validate all segments assigned to you</p>
          </div>
          
          {notifications.length > 0 && (
            <div style={{ position: 'relative' }}>
              <FiAlertTriangle size={24} color="#f59e0b" />
              <span style={styles.notificationBadge}>
                {notifications.length}
              </span>
            </div>
          )}
        </div>

        {/* Filters */}
        <div style={styles.filters}>
          <div style={{ position: 'relative' }}>
            <FiSearch style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              style={{ ...styles.searchInput, paddingLeft: '40px' }}
              placeholder="Search segments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            style={styles.filterSelect}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Unassigned">Unassigned</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Submitted for Review">Submitted for Review</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Needs Revision">Needs Revision</option>
            <option value="Validated">Validated</option>
          </select>
        </div>

        <div style={styles.segmentList}>
          {filteredSegments.length === 0 ? (
            <div style={styles.emptyState}>
              <h3>No segments found</h3>
              <p>{segments.length === 0 
                ? "You don't have any segments assigned yet." 
                : "No segments match your search criteria."}</p>
            </div>
          ) : (
            filteredSegments.map(segment => (
              <div key={segment.id} style={getCardStyle(segment.annotation_status)}>
                <div style={styles.segmentHeader}>
                  <div>
                    <div style={styles.segmentId}>{segment.segment_id}</div>
                    <span style={getStatusStyle(segment.annotation_status)}>
                      {segment.annotation_status}
                    </span>
                  </div>
                  <div style={styles.segmentActions}>
                    {editingSegment !== segment.id ? (
                      <>
                        <button
                          style={{ ...styles.actionButton, ...styles.editButton }}
                          onClick={() => handleEditSegment(segment)}
                          title="Edit segment"
                        >
                          <FiEdit size={16} />
                        </button>
                        <button
                          style={{ ...styles.actionButton, ...styles.deleteButton }}
                          onClick={() => handleDeleteSegment(segment.id)}
                          title="Delete segment"
                        >
                          <FiTrash2 size={16} />
                        </button>
                        {segment.annotation_status !== 'Validated' && (
                          <button
                            style={{ ...styles.actionButton, ...styles.validateButton }}
                            onClick={() => handleValidateSegment(segment.id)}
                            title="Validate segment"
                          >
                            <FiCheck size={16} />
                          </button>
                        )}
                      </>
                    ) : (
                      <div style={styles.editActions}>
                        <button
                          style={styles.saveButton}
                          onClick={() => handleSaveSegment(segment.id)}
                        >
                          <FiSave size={16} /> Save
                        </button>
                        <button
                          style={styles.cancelButton}
                          onClick={handleCancelEdit}
                        >
                          <FiX size={16} /> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div style={styles.segmentContent}>
                  <div style={styles.textRow}>
                    <div style={styles.label}>Text:</div>
                    {editingSegment === segment.id ? (
                      <input
                        style={styles.editInput}
                        value={segment.text}
                        onChange={(e) => updateSegmentField(segment.id, 'text', e.target.value)}
                      />
                    ) : (
                      <div style={styles.value}>{segment.text}</div>
                    )}
                  </div>
                  
                  <div style={styles.textRow}>
                    <div style={styles.label}>WX Text:</div>
                    {editingSegment === segment.id ? (
                      <input
                        style={styles.editInput}
                        value={segment.wxtext}
                        onChange={(e) => updateSegmentField(segment.id, 'wxtext', e.target.value)}
                      />
                    ) : (
                      <div style={styles.value}>{segment.wxtext || 'Not available'}</div>
                    )}
                  </div>
                  
                  <div style={styles.textRow}>
                    <div style={styles.label}>English Text:</div>
                    {editingSegment === segment.id ? (
                      <input
                        style={styles.editInput}
                        value={segment.englishtext}
                        onChange={(e) => updateSegmentField(segment.id, 'englishtext', e.target.value)}
                      />
                    ) : (
                      <div style={styles.value}>{segment.englishtext || 'Not available'}</div>
                    )}
                  </div>
                </div>

                {/* >>> NEW: Sentence-level feedback UI */}
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: '#1e293b' }}>
                    Sentence-level Feedback
                  </div>

                  {splitIntoSentences(segment.text).map((sent, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: '0.75rem',
                        marginBottom: '0.6rem',
                        alignItems: 'flex-start'
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ marginBottom: '0.25rem', color: '#475569' }}>
                          {idx + 1}. {sent}
                        </div>

                        <textarea
                          style={{
                            width: '100%',
                            minHeight: '64px',
                            padding: '0.5rem',
                            border: '1px solid #d1d5db',
                            borderRadius: '6px',
                            fontSize: '0.95rem',
                            resize: 'vertical'
                          }}
                          placeholder="Write feedback for this sentence..."
                          value={(feedbackBySegment[segment.id] || {})[idx] || ''}
                          onChange={(e) => handleSentenceFeedbackChange(segment.id, idx, e.target.value)}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <button
                          onClick={() => submitSentenceFeedback(segment.id, idx, sent)}
                          style={{
                            padding: '0.5rem 0.8rem',
                            borderRadius: '6px',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: '#f59e0b',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem'
                          }}
                          disabled={!!submittingFeedback[`${segment.id}_${idx}`]}
                          title="Submit feedback for this sentence"
                        >
                          <FiSend size={14} /> Send
                        </button>
                      </div>
                    </div>
                  ))}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                    <button
                      onClick={() => submitAllSegmentFeedback(segment.id, splitIntoSentences(segment.text))}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#6366f1',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      Submit All
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Feedback Section */}
        <div style={styles.feedbackSection}>
          <h3 style={styles.feedbackTitle}>General Feedback</h3>
          <textarea
            style={styles.feedbackTextarea}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Provide general feedback about your assigned segments..."
          />
          <button
            style={styles.submitFeedbackButton}
            onClick={() => {
              // For general feedback, use first segment if available (keeps existing behaviour)
              if (segments.length > 0) {
                handleSubmitFeedback(segments[0].id);
              } else {
                alert('Please add a segment first to submit feedback');
              }
            }}
          >
            <FiSend size={16} /> Submit Feedback
          </button>
        </div>
      </div>
    </div>
  );
};

export default SegmentValidation;
