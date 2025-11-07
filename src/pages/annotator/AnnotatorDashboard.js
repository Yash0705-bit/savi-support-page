import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Form, Input, Select, message,notification, Card, Checkbox,Tabs, InputNumber, Tag, Typography, Progress, Row, Col, Statistic, Space, Tooltip, Alert, Spin, Collapse } from 'antd';
import { 
  EditOutlined, 
  EyeOutlined, 
  SendOutlined, 
  PlusOutlined, 
  DeleteOutlined, 
  InfoCircleOutlined,
  FileTextOutlined,
  BookOutlined,
  BarChartOutlined,
  CommentOutlined,
  CaretRightOutlined,CheckOutlined
} from '@ant-design/icons';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../authContext';
import { useNavigate } from 'react-router-dom';
import AnnotatorNavbar from '../../components/AnnotatorNavbar';



const { Option } = Select;
const { Title } = Typography;



const AnnotatorDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [groupedAssignments, setGroupedAssignments] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedUsr, setSelectedUsr] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('lexical');
  const [form] = Form.useForm();
  const { token } = useAuth();
  const [visualizationModalOpen, setVisualizationModalOpen] = useState(false);
  const [visualizationUrl, setVisualizationUrl] = useState('');
  const [usrLanguage, setUsrLanguage] = useState('hindi');
  const [conceptSubmissions, setConceptSubmissions] = useState([]);
  const [currentSegmentIdentifier, setCurrentSegmentIdentifier] = useState(null);
  const [currentSegmentId, setCurrentSegmentId] = useState(null);
  const [conceptModalOpen, setConceptModalOpen] = useState(false);
  const [hasNeedsRevisionSegments, setHasNeedsRevisionSegments] = useState(false);
  const [needsRevisionModalOpen, setNeedsRevisionModalOpen] = useState(false);
  const [needsRevisionSegments, setNeedsRevisionSegments] = useState([]);
  const [currentConceptIndex, setCurrentConceptIndex] = useState(null);
  const [isTyping, setIsTyping] = useState(false); // Add this state
  const [selectedSegmentForDiscourse, setSelectedSegmentForDiscourse] = useState(null);
  const [selectedSegmentUsrData, setSelectedSegmentUsrData] = useState(null);
  const [loadingSegmentData, setLoadingSegmentData] = useState(false);
  const [selectedDiscourseRows, setSelectedDiscourseRows] = useState([]);


  
  const [searchFilters, setSearchFilters] = useState({
    project: '',
    chapter: '',
    segment: ''
  });
  const [newConcept, setNewConcept] = useState({
    concept_label: '',
    hindi_label: '',
    sanskrit_label: '',
    english_label: ''
  });
  const [conceptValidation, setConceptValidation] = useState({
    concept_label: { status: '', message: '' },
    hindi_label: { status: '', message: '' },
    sanskrit_label: { status: '', message: '' },
    english_label: { status: '', message: '' }
  });
  const [validationResults, setValidationResults] = useState({});

  const [tamModalOpen, setTamModalOpen] = useState(false);
  const [newTam, setNewTam] = useState({
    u_tam: '',
    hindi_tam: '',
    sanskrit_tam: '',
    english_tam: ''
  });
  const [tamValidation, setTamValidation] = useState({
    u_tam: { status: '', message: '' },
    hindi_tam: { status: '', message: '' },
    english_tam: { status: '', message: '' }
  });
  const [tamSubmissions, setTamSubmissions] = useState([]);

  const [permissions, setPermissions] = useState({
    lexical: true,
    dependency: true,
    discourse: true,
    construction: true
  });
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    notStarted: 0,
    completionRate: 0
  });
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState('');
  const [selectedSegmentInfo, setSelectedSegmentInfo] = useState(null);
  const [expandedPanels, setExpandedPanels] = useState([]);
  const [visualizationSegments, setVisualizationSegments] = useState([]);
  const navigate = useNavigate();



  // Define all dropdown options
  const semanticCategories = [
    '-', 'anim', 'calendricunit', 'clocktime', 'dom', 'dow', 'era', 'female', 
    'male', 'meas', 'moy', 'ne', 'numex', 'org', 'per/female', 'per/male', 
    'per', 'place', 'season', 'timex', 'yoc'
  ];

  const morphologicalSemantics = [
    '-', 'causative', 'comperless', 'compermore', 'doublecausative', 'dvitva', 
    'kqw', 'mawup', 'pl', 'superl', 'mawup/pl', 'xviwva', 'xviwva/pl'
  ];

  const speakersViews = [
    '-', 'hI_1', 'hI_2', 'hI_3', 'hI_4', 'hI_5', 'hI_6', 'BI_1', 'BI_2', 
    'BI_3', 'BI_4', 'BI_5', 'wo_1', 'wo_2', 'wo_3', 'wo_4', 'waka_1', 'waka_2', 
    'mAwra_1', 'mAwra_2', 'mAwra_3', 'kevala_1', 'sI_1', 'kariba_1', '[shade:jA_1]', 
    '[shade:jA_2]', '[shade:dAla_1]', '[shade:dAla_2]', '[shade:pA_1]', '[shade:xe_1]', 
    '[shade:le_1]', '[shade:uTa_1]', '[shade:bETa_1]', '[shade:Cala_1]', '[shade:laga_1]', 
    '[shade:mara_1]', '[shade:A_1]', '[shade:bana_1]', 'def', 'proximal', 'distal', 
    'respect', 'informal', 'ki_1', 'sIrPa_1', 'sA_1', 'sA_2', 'sA_3', 'sA_4', 
    'lagaBaga_1', 'nA_1', 'nA_2', 'nA_3', 'nA_4', 'basa_1', 'basa_2', 'basa_3', 
    'karIba_1', 'karIba_2', 'TIka_1', 'TIka_2', 'TIka_3', 'TIka_4'
  ];

  const componentTypes = [
    'component1', 'component2', 'component3', 'component4', 'component5', 'component6', 
    'count', 'end', 'head', 'kriyAmUla', 'mod', 'op1', 'op2', 'op3', 'op4', 'op5', 
    'op6', 'op7', 'op8', 'op9', 'op10', 'part', 'start', 'unit', 'unit_value', 
    'unit_every', 'verbalizer', 'whole', 'begin', 'avayavI', 'avayava', 'inside', '-'
  ];

  const relationTypes = [
    "-", "card", "dem", "dur", "extent", "freq", "intf", "jk1", "k1", "k1as", "k1s", 
    "k2", "k2g", "k2p", "k2s", "k2as", "k3", "k3as", "k4", "k4a", "k4as", "k5", 
    "k5as", "k5prk", "k7", "k7a", "k7as", "k7p", "k7t", "krvn", "krvnneg", "main", 
    "mk1", "mod", "neg", "ord", "pk1", "quant", "quantless", "quantmore", "rad", 
    "rask1", "rask2", "rask3", "rask4", "rask5", "rask7", 'rasnegk1', 'rasnegk2', 
    "rbks", "rblak", "rblpk", "rblsk", "rcdelim", "rcelab", "rcloc", "rcprop", 
    "rcsamAnakAla", "rd", "rdl", "re", "rh", "rhh", "rk", "rkl", "rmeas", "rn", 
    "rp", "rprop", "r6", "rpk", "rs", "rsma", "rsm", "rsk", "rt", "ru", "rv", 
    "rvks", "rviroXIk1", "rviroXIk2", "vIpsA", "vkvn"
  ];

  const discourserel = [
    '-', 'coref', 'AvaSyakawApariNAma', 'AvaSyakawApariNAma.nahIM', 'anyawra', 
    'arWAwa', 'kAryakAraNa', 'kAryaxyowaka', 'kqw', 'meas', 'samuccaya', 
    'samuccaya.BI', 'samuccaya.alAvA', 'samuccaya.awirikwa', 'samuccaya.samAveSI', 
    'span_1', 'span_2', 'uXAharaNasvarUpa', 'viroXi', 'viroXaxyotaka', 
    'vyABicAra', 'vyaBicAra'
  ];

  const constructionOptions = [
    '-', '[2-bahubrIhi]', '[2-waw]', '[3-bahubrIhi]', '[3-waw]', '[4-bahubrIhi]', 
    '[4-waw]', '[5-bahubrIhi]', '[5-waw]', '[6-bahubrIhi]', '[6-waw]', 
    '[7-bahubrIhi]', '[7-waw]', '[avyayIBAva]', '[cp_1]', '[cp_2]', '[cp_3]', 
    '[compound_1]', '[compound_2]', '[compound_3]', '[conj_1]', '[conj_2]', 
    '[conj_3]', '[disjunct_1]', '[disjunct_2]', '[disjunct_3]', '[karmaXAraya]', 
    '[maXyamapaxalopI]', '[meas_1]', '[meas_2]', '[op1]', '[op2]', '[span_1]', 
    '[span_2]', '[xvanxva]', '[xvigu]', '[upapaxa]'
  ];

  const isSegmentLocked = (record) => {
    return hasNeedsRevisionSegments && (!record.can_edit || record.review_status !== 'Needs Revision');
  };

  const calculateChapterStats = useCallback((assignments) => {
    let total = assignments.length;
    let completed = 0;
    let inProgress = 0;
    let notStarted = 0;
    
    assignments.forEach(assignment => {
      if (assignment.status === 'Completed' || assignment.assignment_status === 'Completed') {
        completed++;
      } else if (assignment.status === 'In Progress' || assignment.assignment_status === 'In Progress') {
        inProgress++;
      } else {
        notStarted++;
      }
    });
    
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return {
      total,
      completed,
      inProgress,
      notStarted,
      completionRate
    };
  }, []);

  const fetchMyConceptSubmissions = async () => {
    try {
      const res = await axiosInstance.get("/annotator/my_concept_submissions");
      setConceptSubmissions(res.data);

      // 🔔 Trigger rejection notifications
      res.data.forEach(sub => {
        if (sub.status === "rejected" && sub.feedback) {
          notification.error({
            message: `Concept Rejected: ${sub.concept_label}`,
            description: sub.feedback,
            placement: "bottomRight"
          });
        }
      });
    } catch (err) {
      console.error("Failed to fetch my concept submissions", err);
    }
  };

  const getConceptSubmissionForIndex = (segmentIdentifier, conceptIndex) => {
  if (!segmentIdentifier || conceptIndex === undefined) return null;

    return conceptSubmissions.find(sub =>
      sub.segment_id === segmentIdentifier &&
      Number(sub.concept_index) === Number(conceptIndex)
    );
  };


  const validateField = async (field, value) => {
    if (!value && field !== 'sanskrit_label' && field !== 'english_label') {
      setConceptValidation(prev => ({
        ...prev,
        [field]: { status: 'error', message: 'This field is required' }
      }));
      return;
    }

    // For optional fields, if empty, mark as valid
    if ((field === 'sanskrit_label' || field === 'english_label') && !value) {
      setConceptValidation(prev => ({
        ...prev,
        [field]: { status: 'success', message: 'Field is optional' }
      }));
      return;
    }

    try {
      setConceptValidation(prev => ({
        ...prev,
        [field]: { status: 'validating', message: 'Validating...' }
      }));

      const response = await axiosInstance.get('/annotator/validate_label', {
        params: { field, label: value }
      });
      
      setConceptValidation(prev => ({
        ...prev,
        [field]: { 
          status: response.data.exists ? 'error' : 'success', 
          message: response.data.message 
        }
      }));
      
      setValidationResults(prev => ({ 
        ...prev, 
        [field]: {
          exists: response.data.exists,
          message: response.data.message,
          suggestions: response.data.suggestions || []
        }
      }));
    } catch (error) {
      console.error("Validation error:", error);
      setConceptValidation(prev => ({
        ...prev,
        [field]: { status: 'error', message: 'Validation failed' }
      }));
    }
  };

   const handleSubmitConcept = async () => {
    // Check if all required fields are valid
    const requiredFields = ['concept_label', 'hindi_label'];
    const hasErrors = requiredFields.some(field => 
      conceptValidation[field]?.status === 'error' || !newConcept[field]
    );
    
    if (hasErrors) {
      message.error('Please fix validation errors before submitting');
      return;
    }
    
    try {
      // Get current segment context if available
      const segmentContext = selectedUsr?.segment || {};
      
      // Get the current active lexical field index where the concept is being added
      const lexicalInfo = form.getFieldValue('lexical_info') || [];
      const currentActiveIndex = currentConceptIndex || 
                                (lexicalInfo.length > 0 ? lexicalInfo[lexicalInfo.length - 1].index : 1);
      
      const submissionData = {
        ...newConcept,
        segment_id: currentSegmentId,
        original_text: segmentContext.text,
        wx_text: segmentContext.wxtext,
        english_text: segmentContext.englishtext,
        concept_index: currentActiveIndex // Use the correct index where concept is being added
      };
      
      const response = await axiosInstance.post('/annotator/add_concept', submissionData);
      message.success(response.data.msg);
      setConceptModalOpen(false);
      setNewConcept({ 
        concept_label: '', 
        hindi_label: '', 
        sanskrit_label: '', 
        english_label: ''   
      });
      setConceptValidation({
        concept_label: { status: '', message: '' },
        hindi_label: { status: '', message: '' },
        sanskrit_label: { status: '', message: '' },
        english_label: { status: '', message: '' }
      });
      
      // Clear the tracked index after submission
      setCurrentConceptIndex(null);
    } catch (error) {
      message.error("Failed to submit concept");
    }
  };
    const filterAssignments = (assignments) => {
      return assignments.filter(assignment => {
        const matchesProject = !searchFilters.project || 
          assignment.project_title.toLowerCase().includes(searchFilters.project.toLowerCase());
        const matchesChapter = !searchFilters.chapter || 
          assignment.chapter_title.toLowerCase().includes(searchFilters.chapter.toLowerCase());
        const matchesSegment = !searchFilters.segment || 
          assignment.segment_identifier.toLowerCase().includes(searchFilters.segment.toLowerCase());
        
        return matchesProject && matchesChapter && matchesSegment;
      });
    };

   const fetchMyTAMSubmissions = async () => {
    try {
      const res = await axiosInstance.get("/annotator/tam/my_submissions");
      setTamSubmissions(res.data);
    } catch (err) {
      console.error("Failed to fetch my TAM submissions", err);
    }
  };

  // Validate TAM field
  const validateTAMField = async (field, value) => {
    if (!value && field !== 'sanskrit_tam') {
      setTamValidation(prev => ({
        ...prev,
        [field]: { status: 'error', message: 'This field is required' }
      }));
      return;
    }

    try {
      setTamValidation(prev => ({
        ...prev,
        [field]: { status: 'validating', message: 'Validating...' }
      }));

      const response = await axiosInstance.get('/annotator/tam/validate', {
        params: { field, value }
      });
      
      setTamValidation(prev => ({
        ...prev,
        [field]: { 
          status: response.data.exists ? 'error' : 'success', 
          message: response.data.message 
        }
      }));
    } catch (error) {
      console.error("TAM validation error:", error);
      setTamValidation(prev => ({
        ...prev,
        [field]: { status: 'error', message: 'Validation failed' }
      }));
    }
  };

  // Handle TAM submission
  const handleSubmitTAM = async () => {
    const requiredFields = ['u_tam', 'hindi_tam', 'english_tam'];
    const hasErrors = requiredFields.some(field => 
      tamValidation[field]?.status === 'error' || !newTam[field]
    );
    
    if (hasErrors) {
      message.error('Please fix validation errors before submitting');
      return;
    }
    
    try {
      const segmentContext = selectedUsr?.segment || {};
      const lexicalInfo = form.getFieldValue('lexical_info') || [];
      const currentActiveIndex = currentConceptIndex || 
                                (lexicalInfo.length > 0 ? lexicalInfo[lexicalInfo.length - 1].index : 1);
      
      // Get the base concept to create the compound concept
      const currentConcept = lexicalInfo[currentActiveIndex]?.concept || '';
      const { baseConcept } = extractTAMParts(currentConcept);
      
      const submissionData = {
        ...newTam,
        segment_id: currentSegmentId,
        original_text: segmentContext.text,
        wx_text: segmentContext.wxtext,
        english_text: segmentContext.englishtext
      };
      
      const response = await axiosInstance.post('/annotator/tam/submit', submissionData);
      message.success(response.data.msg);
      
      // Update the concept field with the compound concept
      const compoundConcept = `${baseConcept}-${newTam.u_tam}`;
      const updatedLexicalInfo = lexicalInfo.map((item, idx) => 
        idx === currentActiveIndex ? { ...item, concept: compoundConcept } : item
      );
      
      form.setFieldsValue({ lexical_info: updatedLexicalInfo });
      
      setTamModalOpen(false);
      setNewTam({ 
        u_tam: '', 
        hindi_tam: '', 
        sanskrit_tam: '', 
        english_tam: ''   
      });
      setTamValidation({
        u_tam: { status: '', message: '' },
        hindi_tam: { status: '', message: '' },
        english_tam: { status: '', message: '' }
      });
      
      setCurrentConceptIndex(null);
    } catch (error) {
      message.error("Failed to submit TAM");
    }
  };

  const groupAssignmentsByChapter = useCallback((assignmentsData) => {
    const grouped = {};
    
    assignmentsData.forEach(assignment => {
      const chapterKey = `${assignment.project_title}-${assignment.chapter_title}`;
      
      if (!grouped[chapterKey]) {
        grouped[chapterKey] = {
          projectTitle: assignment.project_title,
          chapterTitle: assignment.chapter_title,
          assignments: [],
          stats: {
            total: 0,
            completed: 0,
            inProgress: 0,
            notStarted: 0,
            completionRate: 0
          }
        };
      }
      
      grouped[chapterKey].assignments.push(assignment);
    });
    
    // Calculate stats for each chapter
    Object.keys(grouped).forEach(key => {
      grouped[key].stats = calculateChapterStats(grouped[key].assignments);
    });
    
    return grouped;
  }, [calculateChapterStats]);

  const fetchReviewStatuses = useCallback(async () => {
    try {
      const response = await axiosInstance.get('/annotator/review_statuses');
      const statusMap = {};

      response.data.forEach(item => {
        statusMap[item.assignment_id] = {
          reviewStatus: item.review_status,
          canEdit: item.can_edit,
          feedback: item.feedback
        };
      });

      return statusMap; // ✅ now it's a map
    } catch (error) {
      console.error('Failed to fetch review statuses:', error);
      return {};
    }
  }, []);
  

  const fetchAssignments = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      
      const [assignmentsResponse, reviewStatuses] = await Promise.all([
        axiosInstance.get('/annotator/dashboard'),
        fetchReviewStatuses()
      ]);
      
      const timestamp = new Date().getTime();
      const flattenedAssignments = [];
      
      assignmentsResponse.data.forEach(project => {
        project.chapters.forEach(chapter => {
          chapter.assignments.forEach(assignment => {
            if (assignment.usrs && assignment.usrs.length > 0) {
              assignment.usrs.forEach(usr => {
                const assignmentStatus = reviewStatuses[assignment.assignment_id] || {};

                
                flattenedAssignments.push({
                  key: `${assignment.assignment_id}_${usr.usr_id}_${timestamp}`,
                  assignment_id: assignment.assignment_id,
                  usr_id: usr.usr_id,
                  project_title: project.title,
                  segment_id: assignment.segment_id,
                  segment_identifier: assignment.segment_identifier,
                  chapter_title: chapter.title,
                  segment_text: assignment.segment_text,
                  sentence_type: usr.sentence_type,
                  status: usr.status,
                  assignment_status: assignment.annotation_status, // ✅ use annotation_status
                  review_status: assignment.status     // ✅ take directly from dashboard API
                                  || assignmentStatus.reviewStatus 
                                  || 'Not Submitted',
                  can_edit: assignmentStatus.can_edit !== false,
                  feedback: assignment.feedback || assignmentStatus.feedback,
                  assign_lexical: assignment.can_edit_lexical,
                  assign_dependency: assignment.can_edit_dependency,
                  assign_discourse: assignment.can_edit_discourse,
                  assign_construction: assignment.can_edit_construction,
                  updated_at: assignment.updated_at
                });

              });
            } else {
              flattenedAssignments.push({
                key: `${assignment.assignment_id}_${timestamp}`,
                assignment_id: assignment.assignment_id,
                usr_id: null,
                project_title: project.title,
                segment_id: assignment.segment_id,
                segment_identifier: assignment.segment_identifier,
                chapter_title: chapter.title,
                segment_text: assignment.segment_text,
                sentence_type: null,
                status: 'No USRs',
                assignment_status: assignment.status,
                review_status: 'Not Applicable',
                can_edit: false,
                feedback: assignment.feedback,
                assign_lexical: assignment.can_edit_lexical,
                assign_dependency: assignment.can_edit_dependency,
                assign_discourse: assignment.can_edit_discourse,
                assign_construction: assignment.can_edit_construction,
                updated_at: assignment.updated_at
              });
            }
          });
        });
      });
      
      // Check if there are any segments that need revision
      const needsRevisionExists = flattenedAssignments.some(
        assignment => assignment.review_status === 'Needs Revision' && assignment.can_edit
      );
      
      // Extract needs revision segments
      const revisionSegments = extractNeedsRevisionSegments(flattenedAssignments);
      setNeedsRevisionSegments(revisionSegments);

      setHasNeedsRevisionSegments(needsRevisionExists);
      setAssignments(flattenedAssignments);
      setGroupedAssignments(groupAssignmentsByChapter(flattenedAssignments));
      
      const overallStats = calculateChapterStats(flattenedAssignments);
      setStats(overallStats);
      
      setLoading(false);
    } catch (error) {
      message.error('Failed to fetch assignments');
      console.error('Fetch error:', error);
      setLoading(false);
    }
  }, [token, fetchReviewStatuses, groupAssignmentsByChapter, calculateChapterStats]);

  useEffect(() => {
    if (!token) return;
    (async () => {
      await fetchAssignments();
      await fetchMyConceptSubmissions();
      await fetchMyTAMSubmissions();
    })();
  }, [token, fetchAssignments]);

    const getAssignedSegments = useCallback(() => {
  const segmentsMap = new Map();
  
  assignments.forEach(assignment => {
    if (assignment.segment_identifier && assignment.segment_text) {
      segmentsMap.set(assignment.segment_identifier, {
        id: assignment.segment_identifier,
        identifier: assignment.segment_identifier,
        text: assignment.segment_text,
        usr_id: assignment.usr_id
      });
    }
  });
  
  return Array.from(segmentsMap.values());
}, [assignments]);


const handleSegmentSelect = async (segmentId) => {
  if (!segmentId) {
    setSelectedSegmentForDiscourse(null);
    setSelectedSegmentUsrData(null);
    return;
  }
  
  setLoadingSegmentData(true);
  try {
    // Find the assignment for this segment
    const assignment = assignments.find(a => a.segment_identifier === segmentId && a.usr_id);
    
    if (assignment && assignment.usr_id) {
      // Fetch the USR data using the existing API endpoint
      const response = await axiosInstance.get(`/annotator/usr/${assignment.usr_id}`);
      setSelectedSegmentForDiscourse(segmentId);
      
      // Extract the relevant data for display
      const usrData = response.data;
      const lexicalInfo = usrData.usr.lexical_info || [];
      
      setSelectedSegmentUsrData({
        segment_identifier: segmentId,
        lexical_info: lexicalInfo.map(item => ({
          index: item.index || 0,
          concept: item.concept || ''
        }))
      });
    } else {
      message.warning('No USR data available for this segment');
      setSelectedSegmentUsrData(null);
    }
  } catch (error) {
    console.error('Failed to fetch segment USR data:', error);
    message.error('Failed to load segment data');
    setSelectedSegmentUsrData(null);
  } finally {
    setLoadingSegmentData(false);
  }
};

const SegmentSelector = () => {
  const assignedSegments = getAssignedSegments();
  
  return (
    <div style={{ marginBottom: 16, padding: '8px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
      <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '12px' }}>Cross-Reference Other Segments:</div>
      <Select
        placeholder="Select a segment to reference"
        value={selectedSegmentForDiscourse}
        onChange={handleSegmentSelect}
        style={{ width: '100%', marginBottom: 12, fontSize: '11px' }}
        allowClear
        size="small"
      >
        {assignedSegments
          .filter(segment => segment.identifier !== currentSegmentIdentifier) // Exclude current segment
          .map(segment => (
            <Option key={segment.id} value={segment.id}>
              {segment.identifier} - {segment.text.substring(0, 40)}{segment.text.length > 40 ? '...' : ''}
            </Option>
          ))
        }
      </Select>
      
      {loadingSegmentData && (
        <div style={{ textAlign: 'center', padding: 8 }}>
          <Spin size="small" />
        </div>
      )}
      
      {selectedSegmentUsrData && (
        <div>
          <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '11px' }}>
            Concepts for: {selectedSegmentUsrData.segment_identifier}
          </div>
          <Table
            dataSource={selectedSegmentUsrData.lexical_info}
            columns={[
              {
                title: 'Index',
                dataIndex: 'index',
                key: 'index',
                width: 50,
                render: (index) => (
                  <div style={{ textAlign: 'center', fontWeight: 'bold' }}>{index}</div>
                )
              },
              {
                title: 'Concept',
                dataIndex: 'concept',
                key: 'concept',
                render: (concept) => concept || '-'
              },
              {
                title: 'Action',
                key: 'action',
                width: 70,
                render: (_, record) => (
                  <Button
                    size="small"
                    type="link"
                    style={{ fontSize: '10px', padding: '0 4px' }}
                    onClick={() => {
                      if (selectedDiscourseRows.length === 0) {
                        message.warning('Please select at least one row in the discourse table first');
                        return;
                      }
                      
                      // Auto-fill the head_index field for all selected rows
                      const currentDiscourseInfo = form.getFieldValue('discourse_coref_info') || [];
                      const updatedDiscourseInfo = currentDiscourseInfo.map(item => {
                        // Check if this item is selected
                        if (selectedDiscourseRows.includes(item.index)) {
                          return {
                            ...item,
                            head_index: `${selectedSegmentUsrData.segment_identifier}.${record.index}`
                          };
                        }
                        return item;
                      });
                      
                      form.setFieldsValue({ discourse_coref_info: updatedDiscourseInfo });
                      message.success(`Head index set for ${selectedDiscourseRows.length} row(s)`);
                    }}
                  >
                    Use
                  </Button>
                )
              }
            ]}
            size="small"
            pagination={false}
            scroll={{ y: 150 }}
            style={{ fontSize: '10px' }}
            rowKey="index"
          />
        </div>
      )}
    </div>
  );
};




    const extractNeedsRevisionSegments = (assignmentsData) => {
      const needsRevision = [];
      
      assignmentsData.forEach(assignment => {
        if (assignment.review_status === 'Needs Revision' && assignment.can_edit) {
          needsRevision.push({
            project: assignment.project_title,
            chapter: assignment.chapter_title,
            segmentId: assignment.segment_identifier,
            segmentText: assignment.segment_text,
            usrId: assignment.usr_id,
            feedback: assignment.feedback
          });
        }
      });
      
      return needsRevision;
    };

   

    const searchConcepts = async (term) => {
      const baseTerm = term.replace(/_\d+$/, ''); // Remove numeric suffix
      const response = await axiosInstance.get('/annotator/search_concepts', {
        params: {
          term: baseTerm,
          lang: usrLanguage,
          exact: true
        }
      });
      return response.data.results;
    };

    const handleViewFeedback = (feedback, record) => {
      if (!feedback) return;
      
      setSelectedFeedback(feedback);
      setSelectedSegmentInfo({
        project: record.project_title,
        chapter: record.chapter_title,
        segment: record.segment_identifier,
        segmentText: record.segment_text
      });
      setFeedbackModalOpen(true);
    };

    const handleEdit = async (usrId,record) => {
      if (!usrId) {
        message.error('No USR ID provided for editing');
        return;
      }

      try {
        const response = await axiosInstance.get(`/annotator/usr/${usrId}`);
        setSelectedUsr(response.data);

        setCurrentSegmentId(response.data.segment.id);
        const segmentIdentifier = response.data.segment.segment_id || response.data.segment.segment_identifier;
        setCurrentSegmentIdentifier(record.segment_identifier);

        setUsrLanguage(response.data.usr.language || 'hindi');
        console.log("Segment from /usr API:", response.data.segment);
        console.log("Using identifier:", segmentIdentifier);

        // Set permissions from the assignment
        const assignmentPermissions = response.data.permissions || {};
        setPermissions({
          lexical: assignmentPermissions.assign_lexical || false,
          dependency: assignmentPermissions.assign_dependency || false,
          discourse: assignmentPermissions.assign_discourse || false,
          construction: assignmentPermissions.assign_construction || false
        });

        const usr = response.data.usr;

        // Get lexical info - this is our source of truth for concepts
        const lexicalInfo = assignmentPermissions.assign_lexical ? (usr.lexical_info || []).map(li => ({
          id: li.id,
          concept: li.concept || '',
          index: li.index || 0,
          semantic_category: li.semantic_category || '',
          morpho_semantic: li.morpho_semantic || '',
          speakers_view: li.speakers_view || ''
        })) : [];

        // Get all concepts from lexical info
        const allConcepts = lexicalInfo.map(item => ({
          concept: item.concept,
          index: item.index
        }));

        // For dependency info, ensure all concepts are represented
        const dependencyInfo = assignmentPermissions.assign_dependency ? 
        allConcepts.map(concept => {
          const existing = (usr.dependency_info || []).find(di => di.concept === concept.concept);
          return existing ? {
            id: existing.id,
            concept: existing.concept || '',
            index: concept.index, // Use the index from lexical_info
            head_index: existing.head_index ? parseInt(existing.head_index) || 0 : null,
            relation: existing.relation || ''
          } : {
            id: `new-${Math.random().toString(36).substr(2, 9)}`,
            concept: concept.concept,
            index: concept.index, // Use the index from lexical_info
            head_index: null,
            relation: ''
          };
        }) : [];

        // For discourse coref info, ensure all concepts are represented
        const discourseCorefInfo = assignmentPermissions.assign_discourse ? 
          allConcepts.map(concept => {
            const existing = (usr.discourse_coref_info || []).find(dci => dci.concept === concept.concept);
            
            if (existing) {
              let processedHeadIndex = null;
              
              if (existing.head_index !== null && existing.head_index !== undefined && existing.head_index !== "" && existing.head_index !== "-") {
                if (!isNaN(existing.head_index) && existing.head_index !== "") {
                  processedHeadIndex = parseInt(existing.head_index);
                } else {
                  processedHeadIndex = existing.head_index;
                }
              }
              
              return {
                id: existing.id,
                concept: existing.concept || '',
                index: concept.index, 
                head_index: processedHeadIndex,
                relation: existing.relation || ''
              };
            } else {
              return {
                id: `new-${Math.random().toString(36).substr(2, 9)}`,
                concept: concept.concept,
                index: concept.index, 
                head_index: null,
                relation: ''
              };
            }
          }) : [];

          console.log('Discourse coref info:', discourseCorefInfo); // Add this debug log

        // For construction info, ensure all concepts are represented
        const constructionInfo = assignmentPermissions.assign_construction ? 
        allConcepts.map(concept => {
          const existing = (usr.construction_info || []).find(ci => ci.concept === concept.concept);
          return existing ? {
            id: existing.id,
            concept: existing.concept || '',
            index: concept.index, // Use the index from lexical_info
            cxn_index: existing.cxn_index || '',
            component_type: existing.component_type || ''
          } : {
            id: `new-${Math.random().toString(36).substr(2, 9)}`,
            concept: concept.concept,
            index: concept.index, // Use the index from lexical_info
            cxn_index: '',
            component_type: ''
          };
        }) : [];

        // Populate form fields
        form.setFieldsValue({
          sentence_type: usr.sentence_type,
          lexical_info: lexicalInfo,
          dependency_info: dependencyInfo,
          discourse_coref_info: discourseCorefInfo,
          construction_info: constructionInfo,
          sentence_type_info: usr.sentence_type_info || {},
          segment: {
            text: response.data.segment.text,
            wxtext: response.data.segment.wxtext,
            englishtext: response.data.segment.englishtext
          }
        });

        setEditModalOpen(true);
      } catch (error) {
        message.error('Failed to load USR data');
        console.error('handleEdit error:', error);
      }
    };

    const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);

    return debouncedValue;
  };

  
  const ConceptSelect = ({ value, onChange, disabled, onBlur, index }) => {
    const [options, setOptions] = useState([]);
    const [lastSearchedTerm, setLastSearchedTerm] = useState('');

    const debouncedValue = useDebounce(value, 500);

    const fetchOptions = useCallback(async (term) => {
      try {
        const { baseConcept, tamPart } = extractTAMParts(term);

        let results = [];

        if (tamPart) {
          // Search first part using searchConcepts
          const baseResults = await searchConcepts(baseConcept);
          const formattedBase = baseResults.map(item => ({
            value: item.concept_label,
            label: `${item.hindi_label || item.concept_label}${item.english_label ? ` (${item.english_label})` : ''}`
          }));

          // Search second part using searchTAM
          const tamResults = await searchTAM(tamPart);
          const formattedTAM = tamResults.map(item => ({
            value: `${baseConcept}-${item.u_tam}`,
            label: `${baseConcept}-${item.u_tam} (${item.english_tam}) - TAM`
          }));

          results = [...formattedBase, ...formattedTAM];

        } else {
          // Regular concept search if no hyphen
          const conceptResults = await searchConcepts(baseConcept);
          results = conceptResults.map(item => ({
            value: item.concept_label,
            label: `${item.hindi_label || item.concept_label}${item.english_label ? ` (${item.english_label})` : ''}`
          }));

          // Add user's pending/rejected submissions
          conceptSubmissions.forEach(sub => {
            if (sub.status === "pending") {
              results.push({
                value: sub.concept_label,
                label: (
                  <>
                    {sub.concept_label} <Tag color="orange">Pending</Tag>
                  </>
                )
              });
            }
            if (sub.status === "rejected") {
              results.push({
                value: sub.concept_label,
                label: (
                  <>
                    {sub.concept_label} <Tag color="red">Rejected</Tag>
                  </>
                )
              });
            }
          });
        }

        // Always add the "Others" option
        results.push({ value: "__others__", label: "Others (Add new)" });

        setOptions(results);
        setLastSearchedTerm(term);

      } catch (error) {
        console.error("Search error:", error);
        setOptions([{ value: "__others__", label: "Others (Add new)" }]);
      }
    }, [conceptSubmissions]);

    useEffect(() => {
      if (debouncedValue && debouncedValue !== lastSearchedTerm) {
        fetchOptions(debouncedValue);
      }
    }, [debouncedValue, lastSearchedTerm, fetchOptions]);

    const searchTAM = async (term) => {
      try {
        const response = await axiosInstance.get('/annotator/tam/search', {
          params: {
            term: term,
            field: 'u_tam',
            exact: false
          }
        });
        return response.data.results;
      } catch (error) {
        console.error("TAM search error:", error);
        return [];
      }
    };

    const handleSearch = async (term) => {
      if (term && term !== lastSearchedTerm) {
        await fetchOptions(term);
      }
    };


    const handleConceptChangeInternal = (val) => {
      if (val === "__others__") {
        if (form.getFieldValue("segment")?.id) {
          setCurrentSegmentId(form.getFieldValue("segment").id);
        }
        setCurrentConceptIndex(index);
        
        // Check if we're adding a TAM expression
        const currentValue = form.getFieldValue(['lexical_info', index, 'concept']);
        const { tamPart } = extractTAMParts(currentValue);
        
        if (tamPart) {
          setTamModalOpen(true);
          setNewTam({
            u_tam: tamPart,
            hindi_tam: '',
            english_tam: ''
          });
        } else {
          setConceptModalOpen(true);
        }
      } else {
        onChange?.(val);
      }
    };



     return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Select
          showSearch
          value={value}
          placeholder="Search concept..."
          defaultActiveFirstOption={false}
          filterOption={false}
          onSearch={handleSearch}
          onChange={handleConceptChangeInternal}
          onBlur={onBlur}
          notFoundContent={null}
          options={options}
          disabled={disabled}
          style={{ width: '100%' }}
          onFocus={() => {
            if (value && options.length === 0) {
              fetchOptions(value);
            }
          }}
          allowClear
          
        />
      </div>
    );
  };

    

    const handleConceptChange = (name, newConcept) => {
    const currentValues = form.getFieldsValue();
    const currentLexicalItem = currentValues.lexical_info[name];
    if (!currentLexicalItem) return;

    
    const conceptIndex = currentLexicalItem.index; // Get the index

    ["lexical_info", "dependency_info", "discourse_coref_info", "construction_info"].forEach(tab => {
      const tabData = currentValues[tab] || [];
      const updatedTabData = tabData.map(item => {
        if (item && item.index === conceptIndex) { // Match by index, not concept
          return { ...item, concept: newConcept };
        }
        return item;
      });
      form.setFieldsValue({ [tab]: updatedTabData });
    });
  };

    const handleAddLexicalItem = (afterIndex) => {
      if (!permissions.lexical) return;

      const lexicalFields = form.getFieldValue('lexical_info') || [];

      // Compute next index number
      const allIndexes = lexicalFields.map(item => parseInt(item.index) || 0);
      const nextIndex = allIndexes.length > 0 ? Math.max(...allIndexes) + 1 : 1;

      const newId = `new-${Math.random().toString(36).substr(2, 9)}`;
      const newLexicalItem = {
        id: newId,
        concept: '',
        index: nextIndex,
        semantic_category: '',
        morpho_semantic: '',
        speakers_view: ''
      };
      const newDependencyItem = { id: newId, concept: '', index: nextIndex, head_index: null, relation: '' };
      const newDiscourseItem  = { id: newId, concept: '', index: nextIndex, head_index: null, relation: '' };
      const newConstructionItem = { id: newId, concept: '', index: nextIndex, cxn_index: null, component_type: '' };

      // Find position to insert in lexical_info
      const insertPos = lexicalFields.findIndex(item => item.index === afterIndex) + 1;

      const insertAt = (arr, newItem) => {
        const copy = [...arr];
        copy.splice(insertPos, 0, newItem);
        return copy;
      };

      form.setFieldsValue({
        lexical_info: insertAt(lexicalFields, newLexicalItem),
        dependency_info: insertAt(form.getFieldValue('dependency_info') || [], newDependencyItem),
        discourse_coref_info: insertAt(form.getFieldValue('discourse_coref_info') || [], newDiscourseItem),
        construction_info: insertAt(form.getFieldValue('construction_info') || [], newConstructionItem)
      });
    };


    const handleRemoveLexicalItem = (name) => {
      if (!permissions.lexical) return;

      const lexicalFields = form.getFieldValue('lexical_info') || [];
      const itemToRemove = lexicalFields[name];
      if (!itemToRemove) return;

      const indexToRemove = itemToRemove.index;

      const newLexical = lexicalFields.filter((item, i) => i !== name);
      
      // Remove items with the same index from all tabs
      const newDependency = (form.getFieldValue('dependency_info') || []).filter(item => item.index !== indexToRemove);
      const newDiscourse = (form.getFieldValue('discourse_coref_info') || []).filter(item => item.index !== indexToRemove);
      const newConstruction = (form.getFieldValue('construction_info') || []).filter(item => item.index !== indexToRemove);

      form.setFieldsValue({
        lexical_info: newLexical,
        dependency_info: newDependency,
        discourse_coref_info: newDiscourse,
        construction_info: newConstruction
      });
    };

    const handleSave = async () => {
      try {
        const values = await form.validateFields();

        // Build payload
        const payload = {
          sentence_type: values.sentence_type || "-"
        };

        // Use lexical_info as the source of truth for indexes
        const lexicalInfo = values.lexical_info || [];
        
        if (permissions.lexical && lexicalInfo) {
          payload.lexical_info = lexicalInfo.map(item => ({
            ...item,
            index: parseInt(item.index) || 0,
            semantic_category: item.semantic_category || "-",
            morpho_semantic: item.morpho_semantic || "-",
            speakers_view: item.speakers_view || "-"
          }));
        }

        // For other tabs, ensure they use the same indexes as lexical_info
        if (permissions.dependency && values.dependency_info) {
          payload.dependency_info = values.dependency_info
            .filter(item => lexicalInfo.some(li => li.index === item.index)) // Only keep items that exist in lexical_info
            .map(item => ({
              ...item,
              index: parseInt(item.index) || 0,
              head_index: item.head_index === '-' || item.head_index === null || item.head_index === undefined ? "-" : String(item.head_index),
              relation: item.relation || "-"
            }));
        }

        if (permissions.discourse && values.discourse_coref_info) {
          payload.discourse_coref_info = values.discourse_coref_info
            .filter(item => lexicalInfo.some(li => li.index === item.index)) // Only keep items that exist in lexical_info
            .map(item => {
              let processedHeadIndex = "-";
              
              // Handle all cases properly
              if (item.head_index !== null && item.head_index !== undefined && item.head_index !== "") {
                if (typeof item.head_index === 'number') {
                  processedHeadIndex = String(item.head_index);
                } else if (typeof item.head_index === 'string') {
                  // Keep cross-USR references as-is, empty strings become "-"
                  processedHeadIndex = item.head_index.trim() || "-";
                }
              }
              
              return {
                ...item,
                index: parseInt(item.index) || 0,
                head_index: processedHeadIndex,
                relation: item.relation || "-"
              };
            });
        }

        if (permissions.construction && values.construction_info) {
          payload.construction_info = values.construction_info
            .filter(item => lexicalInfo.some(li => li.index === item.index)) // Only keep items that exist in lexical_info
            .map(item => ({
              ...item,
              index: parseInt(item.index) || 0,
              cxn_index: item.cxn_index === '-' || item.cxn_index === null || item.cxn_index === undefined ? "-" : String(item.cxn_index),
              component_type: item.component_type || "-"
            }));
        }

        if (values.sentence_type_info) {
          payload.sentence_type_info = values.sentence_type_info;
        }

        console.log("Final payload:", payload);

        await axiosInstance.put(`/annotator/usr/${selectedUsr.usr.id}`, payload);

        if (values.segment) {
          const segmentPayload = {
            text: values.segment.text || "-",
            wxtext: values.segment.wxtext || "-",
            englishtext: values.segment.englishtext || "-"
          };
          await axiosInstance.put(`/annotator/segment/${selectedUsr.segment.id}`, segmentPayload);
        }

        message.success("USR updated successfully");
        setEditModalOpen(false);

        // Refresh dashboard data
        await fetchAssignments();
      } catch (error) {
        message.error("Failed to update USR");
        console.error("Update error:", error);
      }
    };



    const handleSubmit = async (usrId) => {
      if (!usrId) {
        message.error('No USR ID provided for submission');
        return;
      }

      try {
        // ✅ Use PUT instead of POST
       await axiosInstance.put(`/annotator/usr/${usrId}/submit`);
        message.success("USR submitted for review");

        setAssignments(prev =>
          prev.map(a =>
            a.usr_id === usrId
              ? { ...a, review_status: "Submitted for Review" }
              : a
          )
        );
      } catch (error) {
        message.error('Failed to submit USR');
        console.error(error);
      }
    };


    const extractTAMParts = (concept) => {
      if (!concept) return { baseConcept: '', tamPart: null };
      
      const parts = concept.split('-');
      return {
        baseConcept: parts[0],
        tamPart: parts[1] || null
      };
    };

   const handleVisualize = async (usrId, record = null) => {
      if (!usrId) {
        message.error('No USR ID provided for visualization');
        return;
      }

      try {
        let relatedUsrId = null;
        let relatedSegments = []; // Array to store related segment info
        
        // Always fetch the latest USR data from the database
        const usrResponse = await axiosInstance.get(`/annotator/usr/${usrId}`);
        const usrData = usrResponse.data;
        
        // Check for cross-USR references in discourse head indexes from SAVED data
        const discourseInfo = usrData.usr.discourse_coref_info || [];
        
        for (const item of discourseInfo) {
          if (item.head_index && typeof item.head_index === 'string' && item.head_index.includes('.')) {
            // Extract the segment ID from cross-reference (e.g., "Geo_nios_3ch_0003.4" → "Geo_nios_3ch_0003")
            const parts = item.head_index.split('.');
            if (parts.length === 2) {
              const relatedSegmentId = parts[0];
              
              // Find the assignment with this segment identifier
              const relatedAssignment = assignments.find(
                assignment => assignment.segment_identifier === relatedSegmentId
              );
              
              if (relatedAssignment && relatedAssignment.usr_id) {
                relatedUsrId = relatedAssignment.usr_id;
                relatedSegments.push({
                  id: relatedSegmentId,
                  text: relatedAssignment.segment_text
                }); // Add to related segments
              }
            }
          }
        }

        // Build the URL with query parameters
        let url = `/annotator/visualize_usr?usr_id=${usrId}`;
        
        // Add related USR ID if found
        if (relatedUsrId) {
          url += `&related_usr_id=${relatedUsrId}`;
        }

        const response = await axiosInstance.get(url, {
          responseType: 'blob'
        });
        
        const imageUrl = URL.createObjectURL(response.data);
        setVisualizationUrl(imageUrl);
        
        // Set segment info for display in modal
        const currentSegment = {
          id: record?.segment_identifier || usrData.segment?.segment_id,
          text: record?.segment_text || usrData.segment?.text
        };
        
        const allSegments = [currentSegment, ...relatedSegments].filter(segment => segment.id && segment.text);
        setVisualizationSegments(allSegments);
        
        setVisualizationModalOpen(true);
      } catch (error) {
        message.error('Failed to generate visualization');
        console.error('Visualization error:', error);
      }
    };



    const renderOptimizedSegmentInfo = () => (
    <div 
      style={{ 
        padding: 12,
        backgroundColor: '#fafafa',
        border: '1px solid #d9d9d9',
        borderRadius: 6,
        marginBottom: 16,
        position: 'sticky',
        top: 0,
        zIndex: 1000
      }}
    >
      <Row gutter={8}>
        <Col span={8}>
          <div style={{ marginBottom: 4, fontSize: '12px', fontWeight: 'bold' }}>Original Text</div>
          <Form.Item name={['segment', 'text']} style={{ margin: 0 }}>
            <Input.TextArea 
              rows={2} 
              placeholder="Original text" 
              size="small"
              style={{ fontSize: '12px' }}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <div style={{ marginBottom: 4, fontSize: '12px', fontWeight: 'bold' }}>WX Text</div>
          <Form.Item name={['segment', 'wxtext']} style={{ margin: 0 }}>
            <Input.TextArea 
              rows={2} 
              placeholder="WX text" 
              size="small"
              style={{ fontSize: '12px' }}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <div style={{ marginBottom: 4, fontSize: '12px', fontWeight: 'bold' }}>English Text</div>
          <Form.Item name={['segment', 'englishtext']} style={{ margin: 0 }}>
            <Input.TextArea 
              rows={2} 
              placeholder="English translation" 
              size="small"
              style={{ fontSize: '12px' }}
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={8} style={{ marginTop: 8 }}>
        <Col span={12}>
          <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Sentence Type</div>
          <Form.Item name="sentence_type" style={{ margin: 0 }}>
            <Select size="small" style={{ fontSize: '12px' }}>
              <Option value="declarative">Declarative</Option>
              <Option value="interrogative">Interrogative</Option>
              <Option value="imperative">Imperative</Option>
              <Option value="affirmative">Affirmative</Option>
              <Option value="negative">Negative</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

    const isConstructionPattern = (concept) => {
      return concept && concept.startsWith('[') && concept.endsWith(']');
    };


    const discourseColumns = [
  {
    title: 'Select',
    key: 'select',
    width: 50,
    render: (_, { name }) => {
      const fieldValue = form.getFieldValue('discourse_coref_info') || [];
      const index = fieldValue[name]?.index;
      
      return (
        <Checkbox
          checked={selectedDiscourseRows.includes(index)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedDiscourseRows([...selectedDiscourseRows, index]);
            } else {
              setSelectedDiscourseRows(selectedDiscourseRows.filter(rowIndex => rowIndex !== index));
            }
          }}
        />
      );
    },
  },
  {
    title: 'Idx',
    dataIndex: 'index',
    key: 'index',
    width: 30,
    render: (_, { name }) => {
      try {
        const fieldValue = form.getFieldValue('discourse_coref_info') || [];
        const currentItem = fieldValue[name];
        
        const index = currentItem?.index;
        return (
          <div style={{ textAlign: 'center', fontSize: '10px', fontWeight: 'bold' }}>
            {index || index === 0 ? index : '-'}
          </div>
        );
      } catch (error) {
        return (
          <div style={{ textAlign: 'center', fontSize: '10px', fontWeight: 'bold' }}>
            -
          </div>
        );
      }
    },
  },
  {
    title: 'Concept',
    dataIndex: 'concept',
    key: 'concept',
    width: 120,
    render: (_, { name }) => {
      const fieldValue = form.getFieldValue('discourse_coref_info') || [];
      const concept = fieldValue[name]?.concept || '';
      const index = fieldValue[name]?.index;

      // 🚫 All NON-Lexical tabs → completely read-only
      return (
        <Form.Item name={[name, 'concept']} style={{ margin: 0 }}>
          <Input
            value={concept}
            disabled
            placeholder="Edit in Lexical"
            size="small"
            style={{ fontSize: '10px', opacity: 0.7 }} // greyed out
          />
        </Form.Item>
      );
    },
  },
  {
    title: 'Head',
    dataIndex: 'head_index',
    key: 'head_index',
    width: 70,
    render: (_, { name }) => {
      const fieldValue = form.getFieldValue('discourse_coref_info') || [];
      const headIndex = fieldValue[name]?.head_index;

      return (
        <Form.Item
          name={[name, 'head_index']}
          style={{ margin: 0 }}
          initialValue={headIndex === 0 || headIndex === "0" ? null : headIndex}
        >
          <Input
            placeholder="2 or Seg.4"
            disabled={!permissions.discourse}
            size="small"
            style={{ fontSize: '10px' }}
          />
        </Form.Item>
      );
    },
  },
  {
    title: 'Relation',
    dataIndex: 'relation',
    key: 'relation',
    width: 70,
    render: (_, { name }) => (
      <Form.Item name={[name, 'relation']} style={{ margin: 0 }}>
        <Select 
          disabled={!permissions.discourse} 
          size="small"
          style={{ fontSize: '10px' }}
        >
          {discourserel.map(relation => (
            <Option key={relation} value={relation}>{relation}</Option>
          ))}
        </Select>
      </Form.Item>
    ),
  }
];

  // Update the CompactTable component with more compact styling
const CompactTable = ({ fields, tab, permissions, form, isConstructionPattern, constructionOptions, ConceptSelect, handleConceptChange, getConceptSubmissionForIndex, currentSegmentIdentifier, conceptSubmissions, handleRemoveLexicalItem }) => {
  const getColumns = () => {

     if (tab === 'discourse') {
      return discourseColumns;
    }

    const baseColumns = [
      {
        title: 'Idx',
        dataIndex: 'index',
        key: 'index',
        width: 30, // Reduced from 40
        render: (_, { name }) => {
          try {
            const fieldValue = form.getFieldValue(`${tab === 'discourse' ? 'discourse_coref_info' : `${tab}_info`}`) || [];
            const currentItem = fieldValue[name];
            
            const index = currentItem?.index;
            return (
              <div style={{ textAlign: 'center', fontSize: '10px', fontWeight: 'bold' }}> {/* Reduced font size */}
                {index || index === 0 ? index : '-'}
              </div>
            );
          } catch (error) {
            return (
              <div style={{ textAlign: 'center', fontSize: '10px', fontWeight: 'bold' }}>
                -
              </div>
            );
          }
        },
      },
      {
        title: 'Concept',
        dataIndex: 'concept',
        key: 'concept',
        width: 120, // Reduced from 150
        render: (_, { name }) => {
          const fieldValue = form.getFieldValue(`${tab}_info`) || [];
          const concept = fieldValue[name]?.concept || '';
          const index = fieldValue[name]?.index;

          // 🚫 All NON-Lexical tabs → completely read-only
          if (tab !== 'lexical') {
            return (
              <Form.Item name={[name, 'concept']} style={{ margin: 0 }}>
                <Input
                  value={concept}
                  disabled
                  placeholder="Edit in Lexical"
                  size="small"
                  style={{ fontSize: '10px', opacity: 0.7 }} // greyed out
                />
              </Form.Item>
            );
          }

          // ✅ Lexical tab → editable
          const conceptSubmission = getConceptSubmissionForIndex(
            currentSegmentIdentifier,
            index
          );

          // Check if concept is a complex construction pattern (enclosed by [])
          const isComplexConcept = concept && concept.startsWith('[') && concept.endsWith(']');

          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {isTyping ? (
                <Form.Item
                  name={[name, 'concept']}
                  style={{ margin: 0, flex: 1 }}
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Input
                    placeholder="Type concept manually"
                    size="small"
                    onChange={(e) => handleConceptChange(name, e.target.value, `${tab}_info`)}
                    onBlur={() => setIsTyping(false)}
                    autoFocus
                  />
                </Form.Item>
              ) : isComplexConcept ? (
                // Use dropdown for complex construction concepts
                <Form.Item
                  name={[name, 'concept']}
                  style={{ margin: 0, flex: 1 }}
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <Select
                    showSearch
                    value={concept}
                    onChange={(newValue) => handleConceptChange(name, newValue, `${tab}_info`)}
                    disabled={!permissions[tab]}
                    size="small"
                    style={{ fontSize: '10px' }}
                    filterOption={(input, option) =>
                      option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                    }
                  >
                    {constructionOptions.map(option => (
                      <Option key={option} value={option}>
                        {option}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              ) : (
                // Regular concept select for normal concepts
                <Form.Item
                  name={[name, 'concept']}
                  style={{ margin: 0, flex: 1 }}
                  rules={[{ required: true, message: 'Required' }]}
                >
                  <ConceptSelect
                    onChange={(newValue) =>
                      handleConceptChange(name, newValue, `${tab}_info`)
                    }
                    disabled={!permissions[tab]}
                    index={index}
                    size="small"
                  />
                </Form.Item>
              )}
              {conceptSubmission && (
                <Tag
                  color={
                    conceptSubmission.status === 'pending'
                      ? 'orange'
                      : conceptSubmission.status === 'rejected'
                      ? 'red'
                      : 'green'
                  }
                  style={{
                    fontSize: '9px',
                    padding: '0 2px',
                    height: '14px',
                    lineHeight: '14px',
                  }}
                >
                  {conceptSubmission.status === 'pending'
                    ? 'P'
                    : conceptSubmission.status === 'rejected'
                    ? 'R'
                    : 'A'}
                </Tag>
              )}
            </div>
          );
        },
      }

    ];

    // Tab-specific columns with reduced sizes
    if (tab === 'lexical') {
      baseColumns.push(
        {
          title: 'Semantic',
          dataIndex: 'semantic_category',
          key: 'semantic_category',
          width: 70, // Reduced from 80
          render: (_, { name }) => (
            <Form.Item name={[name, 'semantic_category']} style={{ margin: 0 }}>
              <Select 
                disabled={!permissions[tab]} 
                size="small"
                style={{ fontSize: '10px' }} // Reduced font size
              >
                {semanticCategories.map(category => (
                  <Option key={category} value={category}>{category}</Option>
                ))}
              </Select>
            </Form.Item>
          ),
        },
        {
          title: 'Morpho',
          dataIndex: 'morpho_semantic',
          key: 'morpho_semantic',
          width: 70, // Reduced from 80
          render: (_, { name }) => (
            <Form.Item name={[name, 'morpho_semantic']} style={{ margin: 0 }}>
              <Select 
                disabled={!permissions[tab]} 
                size="small"
                style={{ fontSize: '10px' }} // Reduced font size
              >
                {morphologicalSemantics.map(item => (
                  <Option key={item} value={item}>{item}</Option>
                ))}
              </Select>
            </Form.Item>
          ),
        },
        {
          title: 'View',
          dataIndex: 'speakers_view',
          key: 'speakers_view',
          width: 70, // Reduced from 80
          render: (_, { name }) => (
            <Form.Item name={[name, 'speakers_view']} style={{ margin: 0 }}>
              <Select 
                disabled={!permissions[tab]} 
                size="small"
                style={{ fontSize: '10px' }} // Reduced font size
              >
                {speakersViews.map(view => (
                  <Option key={view} value={view}>{view}</Option>
                ))}
              </Select>
            </Form.Item>
          ),
        },
        {
          title: '',
          key: 'action',
          width: 70, // wider to fit two buttons
          fixed: 'right',
          render: (_, { name }) => {
            const fieldValue = form.getFieldValue('lexical_info') || [];
            const index = fieldValue[name]?.index;

            return permissions[tab] && (
              <Space size={2}>
                <Button 
                  type="text"
                  size="small"
                  onClick={() => handleAddLexicalItem(index)} // 🔑 pass current index
                  icon={<PlusOutlined style={{ fontSize: '10px', color: 'green' }} />}
                  style={{ fontSize: '10px', padding: '0 4px', minWidth: 'auto' }}
                />
                <Button 
                  type="text" 
                  danger 
                  size="small"
                  onClick={() => handleRemoveLexicalItem(name)}
                  icon={<DeleteOutlined style={{ fontSize: '10px' }} />}
                  style={{ fontSize: '10px', padding: '0 4px', minWidth: 'auto' }}
                />
              </Space>
            );
          }
        }

      );
    } else if (tab === 'dependency') {
      baseColumns.push(
        {
          title: 'Head',
          dataIndex: 'head_index',
          key: 'head_index',
          width: 60, // Reduced from 80
          render: (_, { name }) => (
            <Form.Item name={[name, 'head_index']} style={{ margin: 0 }}>
              <InputNumber
                min={0}
                disabled={!permissions[tab]}
                size="small"
                style={{ width: '100%', fontSize: '10px' }} // Reduced font size
                formatter={(value) => value === null || value === undefined || value === '' ? '-' : value}
                parser={(value) => value === '-' ? null : value}
              />
            </Form.Item>
          ),
        },
        {
          title: 'Relation',
          dataIndex: 'relation',
          key: 'relation',
          width: 70, // Reduced from 80
          render: (_, { name }) => (
            <Form.Item name={[name, 'relation']} style={{ margin: 0 }}>
              <Select 
                disabled={!permissions[tab]} 
                size="small"
                style={{ fontSize: '10px' }} // Reduced font size
              >
                {relationTypes.map(relation => (
                  <Option key={relation} value={relation}>{relation}</Option>
                ))}
              </Select>
            </Form.Item>
          ),
        }
      );
    } else if (tab === 'discourse') {
      baseColumns.push(
        {
          title: 'Head',
          dataIndex: 'head_index',
          key: 'head_index',
          width: 70, // Reduced from 80
          render: (_, { name }) => {
            const fieldValue = form.getFieldValue(`${tab}_info`) || [];
            const headIndex = fieldValue[name]?.head_index;

            return (
              <Form.Item
                name={[name, 'head_index']}
                style={{ margin: 0 }}
                initialValue={headIndex === 0 || headIndex === "0" ? null : headIndex}
              >
                <Input
                  placeholder="2 or Seg.4"
                  disabled={!permissions[tab]}
                  size="small"
                  style={{ fontSize: '10px' }} // Reduced font size
                />
              </Form.Item>
            );
          },
        },
        {
          title: 'Relation',
          dataIndex: 'relation',
          key: 'relation',
          width: 70, // Reduced from 80
          render: (_, { name }) => (
            <Form.Item name={[name, 'relation']} style={{ margin: 0 }}>
              <Select 
                disabled={!permissions[tab]} 
                size="small"
                style={{ fontSize: '10px' }} // Reduced font size
              >
                {discourserel.map(relation => (
                  <Option key={relation} value={relation}>{relation}</Option>
                ))}
              </Select>
            </Form.Item>
          ),
        }
      );
    } else if (tab === 'construction') {
      baseColumns.push(
        {
          title: 'CXN',
          dataIndex: 'cxn_index',
          key: 'cxn_index',
          width: 50, // Reduced from 80
          render: (_, { name }) => (
            <Form.Item name={[name, 'cxn_index']} style={{ margin: 0 }}>
              <InputNumber 
                min={0} 
                disabled={!permissions[tab]}
                size="small"
                style={{ width: '100%', fontSize: '10px' }} // Reduced font size
                formatter={(value) => value === null || value === undefined || value === '' ? '-' : value}
                parser={(value) => value === '-' ? null : value}
              />
            </Form.Item>
          ),
        },
        {
          title: 'Component',
          dataIndex: 'component_type',
          key: 'component_type',
          width: 90, // Reduced from 120
          render: (_, { name }) => (
            <Form.Item name={[name, 'component_type']} style={{ margin: 0 }}>
              <Select 
                disabled={!permissions[tab]} 
                size="small"
                style={{ fontSize: '10px' }} // Reduced font size
              >
                {componentTypes.map(type => (
                  <Option key={type} value={type}>{type}</Option>
                ))}
              </Select>
            </Form.Item>
          ),
        }
      );
    }

    return baseColumns;
  };

  return (
    <div style={{ 
      maxHeight: 'calc(100vh - 300px)', 
      overflow: 'auto',
      border: '1px solid #f0f0f0',
      borderRadius: 4
    }}>
      {tab === 'discourse' && selectedDiscourseRows.length > 0 && (
        <div style={{ 
          padding: '4px 8px', 
          backgroundColor: '#e6f7ff', 
          borderBottom: '1px solid #91d5ff',
          fontSize: '10px'
        }}>
          {selectedDiscourseRows.length} row(s) selected
          <Button 
            type="link" 
            size="small" 
            onClick={() => setSelectedDiscourseRows([])}
            style={{ fontSize: '10px', padding: '0 4px', height: 'auto' }}
          >
            Clear
          </Button>
        </div>
      )}
      
      <Table
        dataSource={fields}
        columns={getColumns()}
        rowKey={(field) => field.key}
        pagination={false}
        size="small"
        scroll={{ x: 'max-content' }}
        rowClassName={() => 'compact-row'}
        components={{
          header: {
            cell: (props) => (
              <th {...props} style={{ 
                padding: '2px 4px', 
                fontSize: '10px',
                fontWeight: 'bold',
                backgroundColor: '#fafafa',
                lineHeight: '1.2'
              }} />
            ),
          },
          body: {
            cell: (props) => (
              <td {...props} style={{ 
                padding: '1px 2px', 
                fontSize: '10px',
                lineHeight: '1.2'
              }} />
            ),
          }
        }}
      />
    </div>
  );
};

// Columns for Construction view inside Dependency tab
  const dependencyConstructionColumns = [
    {
      title: 'Idx',
      dataIndex: 'index',
      key: 'index',
      width: 50,
      render: (_, { name }) => {
        const item = form.getFieldValue('construction_info')?.[name];
        return item?.index ?? '-';
      }
    },
    {
      title: 'Concept',
      dataIndex: 'concept',
      key: 'concept',
      width: 120,
      render: (_, { name }) => {
        const item = form.getFieldValue('construction_info')?.[name];
        return (
          <Input
            value={item?.concept || ''}
            disabled
            size="small"
            style={{ fontSize: '10px' }}
          />
        );
      }
    },
    {
      title: 'CXN Index',
      dataIndex: 'cxn_index',
      key: 'cxn_index',
      width: 70,
      render: (_, { name }) => (
        <Form.Item name={[name, 'cxn_index']} style={{ margin: 0 }}>
          <InputNumber
            min={0}
            disabled
            size="small"
            style={{ width: '100%', fontSize: '10px' }}
          />
        </Form.Item>
      )
    },
    {
      title: 'Component Type',
      dataIndex: 'component_type',
      key: 'component_type',
      width: 100,
      render: (_, { name }) => (
        <Form.Item name={[name, 'component_type']} style={{ margin: 0 }}>
          <Select disabled size="small" style={{ fontSize: '10px' }}>
            {componentTypes.map(t => (
              <Option key={t} value={t}>{t}</Option>
            ))}
          </Select>
        </Form.Item>
      )
    }
  ];


const dependencyRelationColumns = [
  {
    title: 'Idx',
    dataIndex: 'index',
    key: 'index',
    width: 50,
    render: (_, { name }) => {
      const item = form.getFieldValue('dependency_info')?.[name];
      return item?.index ?? '-';
    }
  },
  {
    title: 'Concept',
    dataIndex: 'concept',
    key: 'concept',
    width: 120,
    render: (_, { name }) => {
      const item = form.getFieldValue('dependency_info')?.[name];
      return (
        <Input
          value={item?.concept || ''}
          disabled
          size="small"
          style={{ fontSize: '10px' }}
        />
      );
    }
  },
  {
    title: 'Head Index',
    dataIndex: 'head_index',
    key: 'head_index',
    width: 100,
    render: (_, { name }) => {
      const item = form.getFieldValue('dependency_info')?.[name];
      
      return (
        <Form.Item name={[name, 'head_index']} noStyle>
          <InputNumber
            min={0}
            style={{ width: '100%' }}
            disabled={!permissions.dependency}
            // Handle null/undefined values by converting to empty string
            value={item?.head_index === null || item?.head_index === undefined || item?.head_index === '' ? null : item?.head_index}
            formatter={(value) => {
              if (value === null || value === undefined || value === '') {
                return '';
              }
              return value;
            }}
            parser={(value) => {
              if (value === '' || value === '-') return null;
              return value;
            }}
          />
        </Form.Item>
      );
    }
  },
  {
    title: 'Relation',
    dataIndex: 'relation',
    key: 'relation',
    width: 80,
    render: (_, { name }) => (
      <Form.Item name={[name, 'relation']} style={{ margin: 0 }}>
        <Select
          disabled={!permissions.dependency}
          size="small"
          style={{ fontSize: '10px' }}
        >
          {relationTypes.map(r => (
            <Option key={r} value={r}>{r}</Option>
          ))}
        </Select>
      </Form.Item>
    )
  }
];

 const assignmentColumns = [
  {
    title: 'Seg ID',
    dataIndex: 'segment_identifier',
    key: 'segment_identifier',
    width: 70, // Reduced from 100
    render: (text, record) => (
      <Tooltip title={`Segment ID: ${record.segment_id}`}>
        <span style={{ fontSize: '11px' }}>{text}</span>
      </Tooltip>
    )
  },
  {
    title: 'Segment Text',
    dataIndex: 'segment_text',
    key: 'segment_text',
    ellipsis: true,
    width: 120, // Added fixed width
    render: (text, record) => (
      <span 
        title={text}
        style={{
          opacity: isSegmentLocked(record) ? 0.5 : 1,
          cursor: isSegmentLocked(record) ? 'not-allowed' : 'default',
          fontSize: '11px' // Reduced font size
        }}
      >
        {text}
      </span>
    )
  },
  {
    title: 'USR ID',
    dataIndex: 'usr_id',
    key: 'usr_id',
    width: 60, // Reduced from 80
    render: (usrId, record) => (
      <span
        style={{
          opacity: isSegmentLocked(record) ? 0.5 : 1,
          fontSize: '11px' // Reduced font size
        }}
      >
        {usrId ? `USR-${usrId}` : 'N/A'}
      </span>
    )
  },
  {
    title: 'Sent Type',
    dataIndex: 'sentence_type',
    key: 'sentence_type',
    width: 70, // Reduced from 80
    render: (type, record) => (
      <span
        style={{
          opacity: isSegmentLocked(record) ? 0.5 : 1,
          fontSize: '11px' // Reduced font size
        }}
      >
        {type || 'Not set'}
      </span>
    )
  },
  {
    title: 'Review Status',
    key: 'review_status',
    width: 120, // Reduced from 160
    render: (_, record) => {
      if (!record.usr_id) {
        return (
          <span style={{ 
            opacity: isSegmentLocked(record) ? 0.5 : 1,
            fontSize: '11px' // Reduced font size
          }}>
            N/A
          </span>
        );
      }
      
      let color = 'default';
      let displayStatus = record.review_status || 'Not Submitted';

      if (displayStatus === 'Completed') color = 'success';
      else if (displayStatus === 'Needs Revision') color = 'error';
      else if (displayStatus === 'Submitted for Review') color = 'processing';
      else if (displayStatus === 'In Progress') color = 'warning';
      
      const tooltipContent = record.can_edit 
        ? "Can be edited" 
        : isSegmentLocked(record)
          ? "Complete 'Needs Revision' segments first"
          : "Cannot be edited currently";
      
      return (
        <Tooltip title={tooltipContent}>
          <Tag 
            color={color}
            style={{ 
              opacity: isSegmentLocked(record) ? 0.5 : 1,
              fontSize: '10px', // Reduced font size
              padding: '2px 4px', // Reduced padding
              lineHeight: '14px' // Adjusted line height
            }}
          >
            {displayStatus}
          </Tag>
        </Tooltip>
      );
    }
  },
  {
    title: 'Feedback',
    dataIndex: 'feedback',
    key: 'feedback',
    width: 80, // Reduced from 100
    render: (feedback, record) => (
      feedback ? (
        <Button 
          type="link" 
          size="small"
          onClick={() => handleViewFeedback(feedback, record)}
          disabled={isSegmentLocked(record)}
          style={{
            opacity: isSegmentLocked(record) ? 0.5 : 1,
            fontSize: '11px', // Reduced font size
            padding: '0 4px', // Reduced padding
            height: '22px' // Reduced height
          }}
        >
          View
        </Button>
      ) : (
        <span
          style={{
            opacity: isSegmentLocked(record) ? 0.5 : 1,
            fontSize: '11px' // Reduced font size
          }}
        >
          None
        </span>
      )
    )
  },
  {
    title: 'Last Updated',
    dataIndex: 'updated_at',
    key: 'updated_at',
    width: 120, // Reduced from 150
    render: (date, record) => (
      <span
        style={{
          opacity: isSegmentLocked(record) ? 0.5 : 1,
          fontSize: '11px' // Reduced font size
        }}
      >
        {date ? new Date(date).toLocaleString() : 'N/A'}
      </span>
    )
  },
  {
    title: 'Actions',
    key: 'actions',
    width: 180, // Reduced from 200
    fixed: 'right',
    render: (_, record) => {
      const isLocked = isSegmentLocked(record);
      const tooltipTitle = isLocked 
        ? "Complete 'Needs Revision' segments first" 
        : !record.can_edit 
          ? "This segment cannot be edited until review is completed" 
          : "";
      
      return (
        <Space size={4}> {/* Reduced space between buttons */}
          {record.usr_id && (
            <>
              <Tooltip title={tooltipTitle}>
                <Button 
                  type="primary" 
                  size="small" 
                  icon={<EditOutlined style={{ fontSize: '12px' }} />} // Reduced icon size
                  onClick={() => handleEdit(record.usr_id,record)}
                  disabled={!record.usr_id || !record.can_edit || isLocked}
                  style={{
                    fontSize: '11px', // Reduced font size
                    padding: '2px 6px', // Reduced padding
                    height: '24px' // Reduced height
                  }}
                >
                  Edit
                </Button>
              </Tooltip>
              <Button 
                type="default" 
                size="small" 
                icon={<EyeOutlined style={{ fontSize: '12px' }} />} // Reduced icon size
                onClick={() => handleVisualize(record.usr_id, record)}
                disabled={!record.usr_id || isLocked}
                style={{
                    fontSize: '11px', // Reduced font size
                    padding: '2px 6px', // Reduced padding
                    height: '24px' // Reduced height
                  }}
                >
                  View
                </Button>
              <Tooltip title={tooltipTitle}>
                <Button 
                  type="primary" 
                  size="small" 
                  icon={<SendOutlined style={{ fontSize: '12px' }} />} // Reduced icon size
                  onClick={() => handleSubmit(record.usr_id)}
                  disabled={!record.usr_id || record.status === 'Completed' || !record.can_edit || isLocked}
                  style={{
                    fontSize: '11px', // Reduced font size
                    padding: '2px 6px', // Reduced padding
                    height: '24px' // Reduced height
                  }}
                >
                  Submit
                </Button>
              </Tooltip>
            </>
          )}
          {/* Add Feedback Button */}
          <Button 
            type="default" 
            size="small" 
            icon={<CommentOutlined style={{ fontSize: '12px' }} />} // Reduced icon size
            onClick={() => navigate('/annotator/feedback')}
            style={{
              fontSize: '11px', // Reduced font size
              padding: '2px 6px', // Reduced padding
              height: '24px' // Reduced height
            }}
          >
            Feedback
          </Button>
        </Space>
      );
    }
  }
];

  const compactTabItems = [
    {
      key: 'lexical',
      label: (
        <span style={{ fontSize: '12px' }}>
          <FileTextOutlined /> Lexical
          {!permissions.lexical && 
            <Tooltip title="No permission">
              <InfoCircleOutlined style={{ color: '#ccc', marginLeft: 5 }} />
            </Tooltip>
          }
        </span>
      ),
      disabled: !permissions.lexical,
      children: (
        <div style={{ padding: '8px 0' }}>
          <Form.List name="lexical_info">
            {(fields) => (
              <CompactTable 
                fields={fields}
                tab="lexical"
                permissions={permissions}
                form={form}
                isConstructionPattern={isConstructionPattern}
                constructionOptions={constructionOptions}
                ConceptSelect={ConceptSelect}
                handleConceptChange={handleConceptChange}
                getConceptSubmissionForIndex={getConceptSubmissionForIndex}
                currentSegmentIdentifier={currentSegmentIdentifier}
                conceptSubmissions={conceptSubmissions}
                handleRemoveLexicalItem={handleRemoveLexicalItem}
              />
            )}
          </Form.List>
        </div>
      )
    },
     {
      key: 'construction',
      label: (
        <span style={{ fontSize: '12px' }}>
          <BookOutlined /> Construction
          {!permissions.construction && 
            <Tooltip title="No permission">
              <InfoCircleOutlined style={{ color: '#ccc', marginLeft: 5 }} />
            </Tooltip>
          }
        </span>
      ),
      disabled: !permissions.construction,
      children: (
        <div style={{ padding: '8px 0' }}>
          <Form.List name="construction_info">
            {(fields) => (
              <CompactTable 
                fields={fields}
                tab="construction"
                permissions={permissions}
                form={form}
                isConstructionPattern={isConstructionPattern}
                constructionOptions={constructionOptions}
                ConceptSelect={ConceptSelect}
                handleConceptChange={handleConceptChange}
                getConceptSubmissionForIndex={getConceptSubmissionForIndex}
                currentSegmentIdentifier={currentSegmentIdentifier}
                conceptSubmissions={conceptSubmissions}
                handleRemoveLexicalItem={handleRemoveLexicalItem}
              />
            )}
          </Form.List>
        </div>
      )
    },
    {
        key: 'dependency',
        label: (
          <span style={{ fontSize: '12px' }}>
            <BarChartOutlined /> Dependency
            {!permissions.dependency && 
              <Tooltip title="No permission">
                <InfoCircleOutlined style={{ color: '#ccc', marginLeft: 5 }} />
              </Tooltip>
            }
          </span>
        ),
        disabled: !permissions.dependency,
        children: (
           <div style={{ padding: '8px 0' }}>
            {/* Add Visualize button for dependency tab */}
            <div style={{ marginBottom: 8 }}>
              <Button
                type="default"
                icon={<EyeOutlined />}
                onClick={() => handleVisualize(selectedUsr?.usr?.id)}
                size="small"
                disabled={!selectedUsr?.usr?.id}
                style={{ fontSize: '11px' }}
              >
                Visualize
              </Button>
            </div>
            
            <Row gutter={12}>
              {/* Left: Construction details */}
              <Col span={12}>
                <Form.List name="construction_info">
                  {(fields) => (
                    <Table
                      dataSource={fields}
                      columns={dependencyConstructionColumns}
                      pagination={false}
                      size="small"
                      rowKey={(f) => f.key}
                      scroll={{ x: 'max-content' }}
                    />
                  )}
                </Form.List>
              </Col>

              {/* Right: Dependency details */}
              <Col span={12}>
                <Form.List name="dependency_info">
                  {(fields) => (
                    <Table
                      dataSource={fields}
                      columns={dependencyRelationColumns}
                      pagination={false}
                      size="small"
                      rowKey={(f) => f.key}
                      scroll={{ x: 'max-content' }}
                    />
                  )}
                </Form.List>
              </Col>
            </Row>
          </div>
        )
      },
      {
        key: 'discourse',
        label: (
          <span style={{ fontSize: '12px' }}>
            <CommentOutlined /> Discourse
            {!permissions.discourse && 
              <Tooltip title="No permission">
                <InfoCircleOutlined style={{ color: '#ccc', marginLeft: 5 }} />
              </Tooltip>
            }
          </span>
        ),
        disabled: !permissions.discourse,
        children: (
          <div style={{ padding: '8px 0' }}>
            <div style={{ marginBottom: 8 }}>
              <Button
                type="default"
                icon={<EyeOutlined />}
                onClick={() => handleVisualize(selectedUsr?.usr?.id)}
                size="small"
                disabled={!selectedUsr?.usr?.id}
                style={{ fontSize: '11px', marginRight: 8 }}
              >
                Visualize
              </Button>
              
              {selectedDiscourseRows.length > 0 && (
                <Button
                  type="default"
                  size="small"
                  onClick={() => {
                    // Clear head_index for selected rows
                    const currentDiscourseInfo = form.getFieldValue('discourse_coref_info') || [];
                    const updatedDiscourseInfo = currentDiscourseInfo.map(item => {
                      if (selectedDiscourseRows.includes(item.index)) {
                        return {
                          ...item,
                          head_index: ''
                        };
                      }
                      return item;
                    });
                    
                    form.setFieldsValue({ discourse_coref_info: updatedDiscourseInfo });
                    message.success(`Cleared head index for ${selectedDiscourseRows.length} row(s)`);
                  }}
                  style={{ fontSize: '11px' }}
                >
                  Clear Selected
                </Button>
              )}
            </div>
            
            {/* Side-by-side layout for segment selector and discourse table */}
            <Row gutter={16}>
              <Col span={8}>
                {/* Segment selector component */}
                <div style={{ padding: '8px', backgroundColor: '#f9f9f9', borderRadius: '4px', height: '100%' }}>
                  <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '12px' }}>Cross-Reference Other Segments:</div>
                  <Select
                    placeholder="Select a segment to reference"
                    value={selectedSegmentForDiscourse}
                    onChange={handleSegmentSelect}
                    style={{ width: '100%', marginBottom: 12, fontSize: '11px' }}
                    allowClear
                    size="small"
                  >
                    {getAssignedSegments()
                      .filter(segment => segment.identifier !== currentSegmentIdentifier) // Exclude current segment
                      .map(segment => (
                        <Option key={segment.id} value={segment.id}>
                          {segment.identifier} - {segment.text.substring(0, 40)}{segment.text.length > 40 ? '...' : ''}
                        </Option>
                      ))
                    }
                  </Select>
                  
                  {loadingSegmentData && (
                    <div style={{ textAlign: 'center', padding: 8 }}>
                      <Spin size="small" />
                    </div>
                  )}
                  
                  {selectedSegmentUsrData && (
                    <div>
                      <div style={{ marginBottom: 8, fontWeight: 'bold', fontSize: '11px' }}>
                        Concepts for: {selectedSegmentUsrData.segment_identifier}
                      </div>
                      <Table
                        dataSource={selectedSegmentUsrData.lexical_info}
                        columns={[
                          {
                            title: 'Index',
                            dataIndex: 'index',
                            key: 'index',
                            width: 50,
                            render: (index) => (
                              <div style={{ textAlign: 'center', fontWeight: 'bold' }}>{index}</div>
                            )
                          },
                          {
                            title: 'Concept',
                            dataIndex: 'concept',
                            key: 'concept',
                            render: (concept) => concept || '-'
                          },
                          {
                            title: 'Action',
                            key: 'action',
                            width: 70,
                            render: (_, record) => (
                              <Button
                                size="small"
                                type="link"
                                style={{ fontSize: '10px', padding: '0 4px' }}
                                onClick={() => {
                                  if (selectedDiscourseRows.length === 0) {
                                    message.warning('Please select at least one row in the discourse table first');
                                    return;
                                  }
                                  
                                  // Auto-fill the head_index field for all selected rows
                                  const currentDiscourseInfo = form.getFieldValue('discourse_coref_info') || [];
                                  const updatedDiscourseInfo = currentDiscourseInfo.map(item => {
                                    // Check if this item is selected
                                    if (selectedDiscourseRows.includes(item.index)) {
                                      return {
                                        ...item,
                                        head_index: `${selectedSegmentUsrData.segment_identifier}.${record.index}`
                                      };
                                    }
                                    return item;
                                  });
                                  
                                  form.setFieldsValue({ discourse_coref_info: updatedDiscourseInfo });
                                  message.success(`Head index set for ${selectedDiscourseRows.length} row(s)`);
                                }}
                              >
                                Use
                              </Button>
                            )
                          }
                        ]}
                        size="small"
                        pagination={false}
                        scroll={{ y: 300 }}
                        style={{ fontSize: '10px' }}
                        rowKey="index"
                      />
                    </div>
                  )}
                </div>
              </Col>
              
              <Col span={16}>
                <Form.List name="discourse_coref_info">
                  {(fields) => (
                    <CompactTable 
                      fields={fields}
                      tab="discourse"
                      permissions={permissions}
                      form={form}
                      isConstructionPattern={isConstructionPattern}
                      constructionOptions={constructionOptions}
                      ConceptSelect={ConceptSelect}
                      handleConceptChange={handleConceptChange}
                      getConceptSubmissionForIndex={getConceptSubmissionForIndex}
                      currentSegmentIdentifier={currentSegmentIdentifier}
                      conceptSubmissions={conceptSubmissions}
                      handleRemoveLexicalItem={handleRemoveLexicalItem}
                    />
                  )}
                </Form.List>
              </Col>
            </Row>
          </div>
        )
      }
  ];


  const collapseItems = Object.entries(groupedAssignments).map(([key, chapterData]) => {
    const { projectTitle, chapterTitle, assignments} = chapterData;
    
    // Filter assignments for this chapter
    const filteredAssignments = filterAssignments(assignments);
    
    // Count needs revision segments in this chapter
    const needsRevisionCount = filteredAssignments.filter(
      a => a.review_status === 'Needs Revision' && a.can_edit
    ).length;
    
    return {
      key,
      label: (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <span>
            <strong>{projectTitle}</strong> - {chapterTitle}
            {needsRevisionCount > 0 && (
              <Tag color="red" style={{ marginLeft: 8 }}>
                {needsRevisionCount} Needs Revision
              </Tag>
            )}
          </span>
          <Space>
            <Tag color="blue">{filteredAssignments.length} Total</Tag>
            <Tag color="green">{filteredAssignments.filter(a => a.status === 'Completed').length} Completed</Tag>
            <Tag color="orange">{filteredAssignments.filter(a => a.status === 'In Progress').length} In Progress</Tag>
            <Progress 
              type="circle" 
              percent={Math.round((filteredAssignments.filter(a => a.status === 'Completed').length / filteredAssignments.length) * 100) || 0} 
              size={30} 
              format={percent => `${percent}%`}
            />
          </Space>
        </div>
      ),
      children: (
        <Table
          columns={assignmentColumns}
          dataSource={filteredAssignments}
          rowKey="key"
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="small"
          rowClassName={(record) => {
            if (record.review_status === 'Needs Revision' && record.can_edit) {
              return 'needs-revision-row';
            }
            if (isSegmentLocked(record)) {
              return 'locked-row';
            }
            return '';
          }}
        />
      ),
      extra: (
        <Tag color={filteredAssignments.length === 0 ? 'default' : 
                  filteredAssignments.every(a => a.status === 'Completed') ? 'success' : 'processing'}>
          {filteredAssignments.length === 0 ? '0%' : 
          Math.round((filteredAssignments.filter(a => a.status === 'Completed').length / filteredAssignments.length) * 100)}% Complete
        </Tag>
      )
    };
  });

    const handlePanelChange = (keys) => {
      setExpandedPanels(keys);
    };


    return (
      <div style={{ padding: 24, minHeight: '100vh', background: '#f0f2f5' }}>
         <AnnotatorNavbar />
      

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Assignments"
                value={stats.total}
                valueStyle={{ color: '#1890ff' }}
                prefix={<FileTextOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Completed"
                value={stats.completed}
                valueStyle={{ color: '#52c41a' }}
                prefix={<FileTextOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="In Progress"
                value={stats.inProgress}
                valueStyle={{ color: '#faad14' }}
                prefix={<FileTextOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Completion Rate"
                value={stats.completionRate}
                suffix="%"
                valueStyle={{ color: stats.completionRate === 100 ? '#52c41a' : '#1890ff' }}
                prefix={<BarChartOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {hasNeedsRevisionSegments && (
        <Alert
          message="Attention Required"
          description="You have segments that need revision. Please complete these before working on other segments."
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          action={
            <Button 
              size="small" 
              type="primary" 
              onClick={() => setNeedsRevisionModalOpen(true)}
            >
              Show Details
            </Button>
          }
        />
      )}

        <Card style={{ marginBottom: 24 }}>
        <Title level={5}>Search Filters</Title>
        <Row gutter={16}>
          <Col span={8}>
            <Input
              placeholder="Search by Project"
              value={searchFilters.project}
              onChange={(e) => setSearchFilters({...searchFilters, project: e.target.value})}
              allowClear
            />
          </Col>
          <Col span={8}>
            <Input
              placeholder="Search by Chapter"
              value={searchFilters.chapter}
              onChange={(e) => setSearchFilters({...searchFilters, chapter: e.target.value})}
              allowClear
            />
          </Col>
          <Col span={8}>
            <Input
              placeholder="Search by Segment ID"
              value={searchFilters.segment}
              onChange={(e) => setSearchFilters({...searchFilters, segment: e.target.value})}
              allowClear
            />
          </Col>
        </Row>
      </Card>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 50 }}>
            <Spin size="large" />
          </div>
        ) : assignments.length === 0 ? (
          <Alert
            message="No Assignments"
            description="You don't have any assignments yet. Please check back later."
            type="info"
            showIcon
          />
        ) : (
          <Card title="Your Assignments by Project" bordered={false}>
            <Collapse 
              activeKey={expandedPanels}
              onChange={handlePanelChange}
              expandIcon={({ isActive }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
              items={collapseItems}
            />
          </Card>
        )}

       
        <Modal
          title={
            <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
              Edit USR - {selectedUsr?.segment?.segment_id}
            </div>
          }
          open={editModalOpen}
          onCancel={() => setEditModalOpen(false)}
          width="95%"
          style={{ top: 10 }}
          footer={[
            <Button key="cancel" onClick={() => setEditModalOpen(false)} size="small">
              Cancel
            </Button>,
            <Button key="save" type="primary" onClick={handleSave} size="small">
              Save Changes
            </Button>
          ]}
          styles={{ 
            body: { 
              height: 'calc(100vh - 120px)',
              overflow: 'hidden',
              padding: '12px'
            }
          }}
        >
          <div style={{ 
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <Form
              form={form}
              layout="vertical"
              style={{ height: '100%' }}
            >
              {renderOptimizedSegmentInfo()}
              
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <Tabs
                  activeKey={activeTab}
                  onChange={setActiveTab}
                  type="card"
                  size="small"
                  items={compactTabItems}
                  style={{ height: '100%' }}
                  tabBarStyle={{ marginBottom: 8 }}
                />
              </div>
            </Form>
          </div>
        </Modal>


        <Modal
          title="Visualization"
          open={visualizationModalOpen}
          onCancel={() => {
            setVisualizationModalOpen(false);
            setVisualizationSegments([]);
          }}
          footer={null}
          width="90%"
           zIndex={2000}     // ⬅ raise above edit modal
          bodyStyle={{ maxHeight: '80vh', overflowY: 'auto' }}  // ⬅ make scrollable if big
        >
          {/* Display segment information */}
          {visualizationSegments.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 12 }}>
                <strong>Primary Segment: </strong>
                <Tag color="green">{visualizationSegments[0].id}</Tag>
                <div style={{ 
                  marginTop: 8, 
                  padding: '8px 12px', 
                  background: '#f0f9ff', 
                  borderRadius: 4,
                  border: '1px solid #91d5ff'
                }}>
                  <strong>Text: </strong>
                  {visualizationSegments[0].text}
                </div>
              </div>
              
              {visualizationSegments.length > 1 && (
                <div>
                  <strong>Related Segments: </strong>
                  {visualizationSegments.slice(1).map((segment, index) => (
                    <div key={index} style={{ 
                      marginTop: 8, 
                      padding: '8px 12px', 
                      background: '#f6ffed', 
                      borderRadius: 4,
                      border: '1px solid #b7eb8f'
                    }}>
                      <div>
                        <Tag color="blue">{segment.id}</Tag>
                      </div>
                      <div style={{ marginTop: 4 }}>
                        <strong>Text: </strong>
                        {segment.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          <div style={{ textAlign: 'center' }}>
            <img 
              src={visualizationUrl} 
              alt="USR Visualization" 
              style={{ maxWidth: '100%', maxHeight: '60vh' }} 
            />
          </div>
        </Modal>


        <Modal
          title="Review Feedback"
          open={feedbackModalOpen}
          onCancel={() => setFeedbackModalOpen(false)}
          footer={[
            <Button key="close" onClick={() => setFeedbackModalOpen(false)}>
              Close
            </Button>
          ]}
        >
          {selectedSegmentInfo && (
            <div style={{ marginBottom: 16 }}>
              <p><strong>Project:</strong> {selectedSegmentInfo.project}</p>
              <p><strong>Chapter:</strong> {selectedSegmentInfo.chapter}</p>
              <p><strong>Segment:</strong> {selectedSegmentInfo.segment}</p>
              <p><strong>Segment Text:</strong> {selectedSegmentInfo.segmentText}</p>
            </div>
          )}
          <div style={{ 
            background: '#f5f5f5', 
            padding: 16, 
            borderRadius: 4,
            whiteSpace: 'pre-wrap'
          }}>
            {selectedFeedback}
          </div>
        </Modal>
        <Modal
          title="Add New Concept"
          open={conceptModalOpen}
          onCancel={() => {
            setConceptModalOpen(false);
            setConceptValidation({
              concept_label: { status: '', message: '' },
              hindi_label: { status: '', message: '' },
              sanskrit_label: { status: '', message: '' },
              english_label: { status: '', message: '' }
            });
            setValidationResults({});
          }}
          onOk={handleSubmitConcept}
          okButtonProps={{
            disabled: conceptValidation.concept_label?.status === 'error' || 
                      conceptValidation.hindi_label?.status === 'error' ||
                      !newConcept.concept_label ||
                      !newConcept.hindi_label
          }}
          width={600}
        >
          <Form layout="vertical">
            <Form.Item 
              label="Concept Label" 
              required
              validateStatus={conceptValidation.concept_label?.status}
              help={conceptValidation.concept_label?.message}
              extra={validationResults.concept_label?.suggestions && (
                <div style={{ marginTop: 8 }}>
                  <strong>Suggestions:</strong>
                  {validationResults.concept_label.suggestions.map((suggestion, index) => (
                    <Tag key={index} color="blue" style={{ margin: '2px 4px' }}>
                      {suggestion}
                    </Tag>
                  ))}
                </div>
              )}
            >
              <Input 
                value={newConcept.concept_label}
                onChange={e => {
                  setNewConcept({ ...newConcept, concept_label: e.target.value });
                  // Clear validation when user starts typing
                  if (conceptValidation.concept_label.status) {
                    setConceptValidation(prev => ({
                      ...prev,
                      concept_label: { status: '', message: '' }
                    }));
                  }
                }}
                placeholder="Enter concept label"
                suffix={
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => validateField("concept_label", newConcept.concept_label)}
                    loading={conceptValidation.concept_label?.status === 'validating'}
                    icon={<CheckOutlined />}
                  >
                    Validate
                  </Button>
                }
              />
            </Form.Item>

            <Form.Item 
              label="Hindi Label" 
              required
              validateStatus={conceptValidation.hindi_label?.status}
              help={conceptValidation.hindi_label?.message}
              extra={validationResults.hindi_label?.suggestions && (
                <div style={{ marginTop: 8 }}>
                  <strong>Suggestions:</strong>
                  {validationResults.hindi_label.suggestions.map((suggestion, index) => (
                    <Tag key={index} color="blue" style={{ margin: '2px 4px' }}>
                      {suggestion}
                    </Tag>
                  ))}
                </div>
              )}
            >
              <Input 
                value={newConcept.hindi_label}
                onChange={e => {
                  setNewConcept({ ...newConcept, hindi_label: e.target.value });
                  if (conceptValidation.hindi_label.status) {
                    setConceptValidation(prev => ({
                      ...prev,
                      hindi_label: { status: '', message: '' }
                    }));
                  }
                }}
                placeholder="Enter Hindi label"
                suffix={
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => validateField("hindi_label", newConcept.hindi_label)}
                    loading={conceptValidation.hindi_label?.status === 'validating'}
                    icon={<CheckOutlined />}
                  >
                    Validate
                  </Button>
                }
              />
            </Form.Item>

            <Form.Item 
              label="Sanskrit Label (Optional)"
              validateStatus={conceptValidation.sanskrit_label?.status}
              help={conceptValidation.sanskrit_label?.message}
              extra={validationResults.sanskrit_label?.suggestions && (
                <div style={{ marginTop: 8 }}>
                  <strong>Suggestions:</strong>
                  {validationResults.sanskrit_label.suggestions.map((suggestion, index) => (
                    <Tag key={index} color="blue" style={{ margin: '2px 4px' }}>
                      {suggestion}
                    </Tag>
                  ))}
                </div>
              )}
            >
              <Input 
                value={newConcept.sanskrit_label}
                onChange={e => {
                  setNewConcept({ ...newConcept, sanskrit_label: e.target.value });
                  if (conceptValidation.sanskrit_label.status) {
                    setConceptValidation(prev => ({
                      ...prev,
                      sanskrit_label: { status: '', message: '' }
                    }));
                  }
                }}
                placeholder="Enter Sanskrit label (optional)"
                suffix={
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => validateField("sanskrit_label", newConcept.sanskrit_label)}
                    loading={conceptValidation.sanskrit_label?.status === 'validating'}
                    icon={<CheckOutlined />}
                  >
                    Validate
                  </Button>
                }
              />
            </Form.Item>

            <Form.Item 
              label="English Label (Optional)"
              validateStatus={conceptValidation.english_label?.status}
              help={conceptValidation.english_label?.message}
              extra={validationResults.english_label?.suggestions && (
                <div style={{ marginTop: 8 }}>
                  <strong>Suggestions:</strong>
                  {validationResults.english_label.suggestions.map((suggestion, index) => (
                    <Tag key={index} color="blue" style={{ margin: '2px 4px' }}>
                      {suggestion}
                    </Tag>
                  ))}
                </div>
              )}
            >
              <Input 
                value={newConcept.english_label}
                onChange={e => {
                  setNewConcept({ ...newConcept, english_label: e.target.value });
                  if (conceptValidation.english_label.status) {
                    setConceptValidation(prev => ({
                      ...prev,
                      english_label: { status: '', message: '' }
                    }));
                  }
                }}
                placeholder="Enter English label (optional)"
                suffix={
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => validateField("english_label", newConcept.english_label)}
                    loading={conceptValidation.english_label?.status === 'validating'}
                    icon={<CheckOutlined />}
                  >
                    Validate
                  </Button>
                }
              />
            </Form.Item>
          </Form>
        </Modal>
        <Modal
          title="Add New TAM Entry"
          open={tamModalOpen}
          onCancel={() => {
            setTamModalOpen(false);
            setTamValidation({
              u_tam: { status: '', message: '' },
              hindi_tam: { status: '', message: '' },
              english_tam: { status: '', message: '' }
            });
          }}
          onOk={handleSubmitTAM}
          okButtonProps={{
            disabled: tamValidation.u_tam?.status === 'error' || 
                      tamValidation.hindi_tam?.status === 'error' ||
                      tamValidation.english_tam?.status === 'error' ||
                      !newTam.u_tam ||
                      !newTam.hindi_tam ||
                      !newTam.english_tam
          }}
          width={600}
        >
          <Form layout="vertical">
            <Form.Item 
              label="U-TAM" 
              required
              validateStatus={tamValidation.u_tam?.status}
              help={tamValidation.u_tam?.message}
            >
              <Input 
                value={newTam.u_tam}
                onChange={e => {
                  setNewTam({ ...newTam, u_tam: e.target.value });
                  if (tamValidation.u_tam.status) {
                    setTamValidation(prev => ({
                      ...prev,
                      u_tam: { status: '', message: '' }
                    }));
                  }
                }}
                placeholder="Enter U-TAM"
                suffix={
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => validateTAMField("u_tam", newTam.u_tam)}
                    loading={tamValidation.u_tam?.status === 'validating'}
                    icon={<CheckOutlined />}
                  >
                    Validate
                  </Button>
                }
              />
            </Form.Item>

            <Form.Item 
              label="Hindi TAM" 
              required
              validateStatus={tamValidation.hindi_tam?.status}
              help={tamValidation.hindi_tam?.message}
            >
              <Input 
                value={newTam.hindi_tam}
                onChange={e => {
                  setNewTam({ ...newTam, hindi_tam: e.target.value });
                  if (tamValidation.hindi_tam.status) {
                    setTamValidation(prev => ({
                      ...prev,
                      hindi_tam: { status: '', message: '' }
                    }));
                  }
                }}
                placeholder="Enter Hindi TAM"
                suffix={
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => validateTAMField("hindi_tam", newTam.hindi_tam)}
                    loading={tamValidation.hindi_tam?.status === 'validating'}
                    icon={<CheckOutlined />}
                  >
                    Validate
                  </Button>
                }
              />
            </Form.Item>

            <Form.Item 
              label="Sanskrit TAM (Optional)"
              validateStatus={tamValidation.sanskrit_tam?.status}
              help={tamValidation.sanskrit_tam?.message}
            >
              <Input 
                value={newTam.sanskrit_tam}
                onChange={e => setNewTam({ ...newTam, sanskrit_tam: e.target.value })}
                placeholder="Enter Sanskrit TAM (optional)"
              />
            </Form.Item>

            <Form.Item 
              label="English TAM" 
              required
              validateStatus={tamValidation.english_tam?.status}
              help={tamValidation.english_tam?.message}
            >
              <Input 
                value={newTam.english_tam}
                onChange={e => {
                  setNewTam({ ...newTam, english_tam: e.target.value });
                  if (tamValidation.english_tam.status) {
                    setTamValidation(prev => ({
                      ...prev,
                      english_tam: { status: '', message: '' }
                    }));
                  }
                }}
                placeholder="Enter English TAM"
                suffix={
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => validateTAMField("english_tam", newTam.english_tam)}
                    loading={tamValidation.english_tam?.status === 'validating'}
                    icon={<CheckOutlined />}
                  >
                    Validate
                  </Button>
                }
              />
            </Form.Item>
          </Form>
        </Modal>
        <Modal
          title="Segments Needing Revision"
          open={needsRevisionModalOpen}
          onCancel={() => setNeedsRevisionModalOpen(false)}
          footer={[
            <Button key="close" onClick={() => setNeedsRevisionModalOpen(false)}>
              Close
            </Button>
          ]}
          width={800}
        >
          <Table
            columns={[
              {
                title: 'Project',
                dataIndex: 'project',
                key: 'project',
                width: 120,
              },
              {
                title: 'Chapter',
                dataIndex: 'chapter',
                key: 'chapter',
                width: 120,
              },
              {
                title: 'Segment ID',
                dataIndex: 'segmentId',
                key: 'segmentId',
                width: 100,
              },
              {
                title: 'Segment Text',
                dataIndex: 'segmentText',
                key: 'segmentText',
                ellipsis: true,
                render: (text) => (
                  <Tooltip title={text}>
                    <span>{text}</span>
                  </Tooltip>
                )
              },
              {
                title: 'USR ID',
                dataIndex: 'usrId',
                key: 'usrId',
                width: 80,
                render: (usrId) => usrId ? `USR-${usrId}` : 'N/A'
              },
              {
                title: 'Feedback',
                dataIndex: 'feedback',
                key: 'feedback',
                render: (feedback) => (
                  <Tooltip title={feedback}>
                    <span style={{
                      display: 'inline-block',
                      maxWidth: '200px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {feedback}
                    </span>
                  </Tooltip>
                )
              },
              {
                title: 'Action',
                key: 'action',
                width: 80,
                render: (_, record) => (
                  <Button 
                    type="link" 
                    size="small"
                    onClick={() => {
                      setNeedsRevisionModalOpen(false);
                      handleEdit(record.usrId);
                    }}
                    disabled={!record.usrId}
                  >
                    Edit
                  </Button>
                )
              }
            ]}
            dataSource={needsRevisionSegments}
            rowKey={(record) => `${record.project}-${record.chapter}-${record.segmentId}`}
            pagination={{ pageSize: 5 }}
            size="small"
          />
        </Modal>

      </div>
    );
  };

  export default AnnotatorDashboard;