// DictionaryValidatorDashboard.jsx - Fixed tab filtering and data fetching
import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  IconButton
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ApproveIcon from '@mui/icons-material/Check';
import RejectIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router-dom';
import { logout, getAuthUser } from '../../auth/auth';

const DictionaryValidatorDashboard = () => {
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchField, setSearchField] = useState('all');
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [feedback, setFeedback] = useState('');
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [user, setUser] = useState(null);
  
  const navigate = useNavigate();

  const searchFields = [
    { value: 'all', label: 'All Fields' },
    { value: 'hindi', label: 'Hindi Label' },
    { value: 'sanskrit', label: 'Sanskrit Label' },
    { value: 'english', label: 'English Label' }
  ];

  const tabs = [
    { label: 'Pending', status: 'pending' },
    { label: 'Approved', status: 'approved' },
    { label: 'Rejected', status: 'rejected' },
    { label: 'All', status: 'all' }
  ];

  // Fixed useEffect - now includes selectedTab as dependency
  useEffect(() => {
    const authUser = getAuthUser();
    if (authUser) {
      setUser(authUser);
    }
    
    const delayDebounceFn = setTimeout(() => {
      fetchDashboardData();
    }, 300);
    
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, searchField, selectedTab]); // Added selectedTab here

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Get current tab status
      const currentStatus = tabs[selectedTab].status;
      
      // Build query parameters
      const params = {
        search: searchTerm,
      };
      
      // Only include status parameter if it's not 'all'
      if (currentStatus !== 'all') {
        params.status = currentStatus;
      }
      
      console.log('Fetching data with params:', params); // Debug log
      
      const response = await axiosInstance.get('/dictionary_validator/dashboard', {
        params: params
      });

      console.log('Received data:', response.data); // Debug log

      setConcepts(response.data.submissions);
      setStats(response.data.stats);
      setError('');
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.msg || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleApprove = async (conceptId) => {
    try {
      await axiosInstance.post(`/dictionary_validator/concept/${conceptId}/approve`);
      setSuccess('Concept approved successfully');
      setActionDialogOpen(false);
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.msg || err.message);
    }
  };

  const handleReject = async (conceptId) => {
    try {
      await axiosInstance.post(`/dictionary_validator/concept/${conceptId}/reject`, {
        feedback
      });
      setSuccess('Concept rejected successfully');
      setActionDialogOpen(false);
      setFeedback('');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.msg || err.message);
    }
  };

  const handleUpdate = async (conceptData) => {
    try {
      await axiosInstance.put(`/dictionary_validator/concept/${conceptData.id}/update`, conceptData);
      setSuccess('Concept updated successfully');
      setEditDialogOpen(false);
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.msg || err.message);
    }
  };

  const openActionDialog = (concept, type) => {
    setSelectedConcept(concept);
    setActionType(type);
    setActionDialogOpen(true);
  };

  const openEditDialog = (concept) => {
    setSelectedConcept(concept);
    setEditDialogOpen(true);
  };

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
    // Data will be fetched automatically due to useEffect dependency
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Dictionary Validator Portal
          </Typography>
          {user && (
            <Typography variant="body2" sx={{ mr: 2 }}>
              Welcome, {user.name}
            </Typography>
          )}
          <IconButton
            color="inherit"
            onClick={handleLogout}
            title="Logout"
            sx={{ ml: 1 }}
          >
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Dictionary Validator Dashboard
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage concept submissions and maintain dictionary quality
          </Typography>
        </Box>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Concepts
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.total}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Pending Review
                </Typography>
                <Typography variant="h4" color="warning.main" component="div">
                  {stats.pending}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Approved
                </Typography>
                <Typography variant="h4" color="success.main" component="div">
                  {stats.approved}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Rejected
                </Typography>
                <Typography variant="h4" color="error.main" component="div">
                  {stats.rejected}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                label="Search concepts"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                fullWidth
                select
                label="Search in"
                value={searchField}
                onChange={(e) => setSearchField(e.target.value)}
              >
                {searchFields.map((field) => (
                  <MenuItem key={field.value} value={field.value}>
                    {field.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchDashboardData}
                fullWidth
              >
                Refresh Data
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Showing: {concepts.length} concepts
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={selectedTab} onChange={handleTabChange}>
            {tabs.map((tab, index) => (
              <Tab 
                key={tab.status} 
                label={`${tab.label} (${tab.status === 'all' ? stats.total : stats[tab.status] || 0})`} 
              />
            ))}
          </Tabs>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}
        
        <Grid container spacing={3}>
          {concepts.map((concept) => (
            <Grid size={{ xs: 12 }} key={concept.id}>
              <ConceptCard
                concept={concept}
                onApprove={() => openActionDialog(concept, 'approve')}
                onReject={() => openActionDialog(concept, 'reject')}
                onEdit={() => openEditDialog(concept)}
              />
            </Grid>
          ))}
        </Grid>

        {concepts.length === 0 && !loading && (
          <Box textAlign="center" py={6}>
            <Typography variant="h6" color="text.secondary">
              No concepts found for the selected filter
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Current filter: {tabs[selectedTab].label}
              {searchTerm && ` | Search: "${searchTerm}"`}
            </Typography>
          </Box>
        )}

        <ActionDialog
          open={actionDialogOpen}
          onClose={() => setActionDialogOpen(false)}
          concept={selectedConcept}
          actionType={actionType}
          feedback={feedback}
          setFeedback={setFeedback}
          onApprove={handleApprove}
          onReject={handleReject}
        />

        <EditDialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          concept={selectedConcept}
          onUpdate={handleUpdate}
        />
      </Container>
    </>
  );
};

const ConceptCard = ({ concept, onApprove, onReject, onEdit }) => {
  const statusColors = {
    pending: 'warning',
    approved: 'success',
    rejected: 'error'
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography variant="h6" gutterBottom>
              {concept.concept_label}
            </Typography>
            <Chip
              label={concept.validation_status}
              color={statusColors[concept.validation_status]}
              size="small"
            />
          </Box>
          <Box>
            {concept.validation_status === 'pending' && (
              <>
                <Button
                  startIcon={<ApproveIcon />}
                  color="success"
                  onClick={onApprove}
                  sx={{ mr: 1 }}
                >
                  Approve
                </Button>
                <Button
                  startIcon={<RejectIcon />}
                  color="error"
                  onClick={onReject}
                  sx={{ mr: 1 }}
                >
                  Reject
                </Button>
              </>
            )}
            {concept.validation_status === 'pending' && (
              <Button
                startIcon={<EditIcon />}
                onClick={onEdit}
              >
                Edit
              </Button>
            )}
          </Box>
        </Box>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Labels
            </Typography>
            <Typography>Hindi: {concept.hindi_label}</Typography>
            <Typography>Sanskrit: {concept.sanskrit_label || 'N/A'}</Typography>
            <Typography>English: {concept.english_label || 'N/A'}</Typography>
            {concept.mrsc && <Typography>MRSC: {concept.mrsc}</Typography>}
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Context
            </Typography>
            {concept.segment_details ? (
              <>
                <Typography>Segment: {concept.segment_id}</Typography>
                <Typography>Original: {concept.segment_details.text}</Typography>
                <Typography>WX: {concept.segment_details.wxtext}</Typography>
                <Typography>English: {concept.segment_details.englishtext}</Typography>
              </>
            ) : concept.original_text ? (
              <>
                <Typography>Original: {concept.original_text}</Typography>
                <Typography>WX: {concept.wx_text}</Typography>
                <Typography>English: {concept.english_text}</Typography>
              </>
            ) : (
              <Typography>No context available</Typography>
            )}
          </Grid>
        </Grid>

        <Box mt={2}>
          <Typography variant="caption" color="text.secondary">
            Submitted by {concept.submitted_by} on{' '}
            {new Date(concept.created_at).toLocaleDateString()}
          </Typography>
          {concept.feedback && (
            <Typography variant="body2" color="error" mt={1}>
              Feedback: {concept.feedback}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

const ActionDialog = ({ open, onClose, concept, actionType, feedback, setFeedback, onApprove, onReject }) => {
  if (!concept) return null;

  const handleSubmit = () => {
    if (actionType === 'approve') {
      onApprove(concept.id);
    } else if (actionType === 'reject') {
      onReject(concept.id);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {actionType === 'approve' ? 'Approve Concept' : 'Reject Concept'}
      </DialogTitle>
      <DialogContent>
        <Typography gutterBottom>
          Concept: <strong>{concept.concept_label}</strong>
        </Typography>
        <Typography gutterBottom>
          Hindi: <strong>{concept.hindi_label}</strong>
        </Typography>
        
        {actionType === 'reject' && (
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Feedback (required)"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            sx={{ mt: 2 }}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          color={actionType === 'approve' ? 'success' : 'error'}
          disabled={actionType === 'reject' && !feedback.trim()}
        >
          {actionType === 'approve' ? 'Approve' : 'Reject'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const EditDialog = ({ open, onClose, concept, onUpdate }) => {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (concept) {
      setFormData({
        concept_label: concept.concept_label || '',
        hindi_label: concept.hindi_label || '',
        sanskrit_label: concept.sanskrit_label || '',
        english_label: concept.english_label || '',
        mrsc: concept.mrsc || ''
      });
    }
  }, [concept]);

  const handleSubmit = () => {
    onUpdate({ ...concept, ...formData });
  };

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  if (!concept) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Edit Concept</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Concept Label"
              value={formData.concept_label}
              onChange={handleChange('concept_label')}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Hindi Label"
              value={formData.hindi_label}
              onChange={handleChange('hindi_label')}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Sanskrit Label"
              value={formData.sanskrit_label}
              onChange={handleChange('sanskrit_label')}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="English Label"
              value={formData.english_label}
              onChange={handleChange('english_label')}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="MRSC"
              value={formData.mrsc}
              onChange={handleChange('mrsc')}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} color="primary">
          Update Concept
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DictionaryValidatorDashboard;