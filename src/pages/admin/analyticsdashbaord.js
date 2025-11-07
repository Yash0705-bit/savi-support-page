// AnalyticsDashboard.js
import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext"; 

import { 
  FiBarChart2, 
  FiUsers, 
  FiFolder, 
  FiClipboard, 
  FiClock,
  FiTrendingUp,
  FiPieChart,
  FiCalendar,
  FiDownload
} from "react-icons/fi";


const AnalyticsDashboard = () => {
  const { theme } = useContext(ThemeContext);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    end: new Date().toISOString().split('T')[0] // today
  });

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/admin/analytics?start_date=${dateRange.start}&end_date=${dateRange.end}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalyticsData(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch analytics data');
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!analyticsData) return;
    
    const csvContent = [
      'Analytics Report',
      `Generated: ${new Date().toLocaleString()}`,
      `Date Range: ${dateRange.start} to ${dateRange.end}`,
      '',
      'SUMMARY',
      `Total Projects,${analyticsData.summary.total_projects}`,
      `Total Users,${analyticsData.summary.total_users}`,
      `Total Assignments,${analyticsData.summary.total_assignments}`,
      `Pending Approvals,${analyticsData.summary.pending_approvals}`,
      '',
      'ASSIGNMENT BREAKDOWN',
      ...Object.entries(analyticsData.assignment_breakdown).map(([status, count]) => `${status},${count}`),
      '',
      'USER ROLE BREAKDOWN',
      ...Object.entries(analyticsData.user_breakdown).map(([role, count]) => `${role},${count}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-report-${dateRange.start}-to-${dateRange.end}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <div>Loading analytics data...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
          <div>{error}</div>
          <button onClick={fetchAnalytics} style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const styles = {
    container: {
      padding: '2rem',
      maxWidth: '1400px',
      margin: '0 auto',
      minHeight: '100vh',
      backgroundColor: '#f8fafc'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '2rem',
      padding: '1.5rem',
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      border: '1px solid #e2e8f0'
    },
    title: {
      fontSize: '2rem',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem'
    },
    dateFilter: {
      display: 'flex',
      gap: '1rem',
      alignItems: 'center'
    },
    dateInput: {
      padding: '0.5rem',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      fontSize: '0.9rem'
    },
    exportButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '500',
      transition: 'all 0.3s ease',
      '&:hover': {
        backgroundColor: '#059669'
      }
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '1.5rem',
      marginBottom: '2rem'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '1.5rem',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
      border: '1px solid #e2e8f0'
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '1rem'
    },
    cardTitle: {
      fontSize: '1.1rem',
      fontWeight: '600',
      color: '#374151',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    statValue: {
      fontSize: '2.5rem',
      fontWeight: '700',
      color: '#6366f1',
      marginBottom: '0.5rem'
    },
    statLabel: {
      color: '#6b7280',
      fontSize: '0.9rem'
    },
    chartContainer: {
      marginTop: '1rem',
      height: '200px'
    },
    progressBar: {
      height: '8px',
      backgroundColor: '#e5e7eb',
      borderRadius: '4px',
      overflow: 'hidden',
      margin: '0.5rem 0'
    },
    progressFill: {
      height: '100%',
      backgroundColor: '#6366f1',
      borderRadius: '4px',
      transition: 'width 0.3s ease'
    },
    listItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0.75rem 0',
      borderBottom: '1px solid #f3f4f6'
    },
    percentage: {
      color: '#6b7280',
      fontSize: '0.9rem'
    }
  };

  const { summary, assignment_breakdown, user_breakdown, project_languages, recent_activity, top_performers } = analyticsData;

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            <FiBarChart2 /> Analytics Dashboard
          </h1>
          <div style={styles.dateFilter}>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              style={styles.dateInput}
            />
            <span>to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              style={styles.dateInput}
            />
            <button onClick={exportToCSV} style={styles.exportButton}>
              <FiDownload /> Export CSV
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div style={styles.grid}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}><FiFolder /> Projects</h3>
              <FiTrendingUp style={{ color: '#6366f1' }} />
            </div>
            <div style={styles.statValue}>{summary.total_projects}</div>
            <div style={styles.statLabel}>Total Projects</div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}><FiUsers /> Users</h3>
              <FiTrendingUp style={{ color: '#10b981' }} />
            </div>
            <div style={styles.statValue}>{summary.total_users}</div>
            <div style={styles.statLabel}>Registered Users</div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}><FiClipboard /> Assignments</h3>
              <FiTrendingUp style={{ color: '#f59e0b' }} />
            </div>
            <div style={styles.statValue}>{summary.total_assignments}</div>
            <div style={styles.statLabel}>Total Assignments</div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h3 style={styles.cardTitle}><FiClock /> Pending</h3>
              <FiTrendingUp style={{ color: '#ef4444' }} />
            </div>
            <div style={styles.statValue}>{summary.pending_approvals}</div>
            <div style={styles.statLabel}>Pending Approvals</div>
          </div>
        </div>

        {/* Charts Grid */}
        <div style={{ ...styles.grid, gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))' }}>
          {/* Assignment Breakdown */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><FiPieChart /> Assignment Status</h3>
            <div>
              {Object.entries(assignment_breakdown).map(([status, count]) => (
                <div key={status} style={styles.listItem}>
                  <span>{status}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span>{count}</span>
                    <span style={styles.percentage}>
                      {((count / summary.total_assignments) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* User Role Breakdown */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><FiUsers /> User Roles</h3>
            <div>
              {Object.entries(user_breakdown).map(([role, count]) => (
                <div key={role} style={styles.listItem}>
                  <span>{role}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span>{count}</span>
                    <span style={styles.percentage}>
                      {((count / summary.total_users) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><FiCalendar /> Recent Activity</h3>
            <div>
              <div style={styles.listItem}>
                <span>New Projects</span>
                <span>{recent_activity.new_projects}</span>
              </div>
              <div style={styles.listItem}>
                <span>New Users</span>
                <span>{recent_activity.new_users}</span>
              </div>
              <div style={styles.listItem}>
                <span>Completed Assignments</span>
                <span>{recent_activity.completed_assignments}</span>
              </div>
            </div>
          </div>

          {/* Top Performers */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}><FiTrendingUp /> Top Annotators</h3>
            <div>
              {top_performers.annotators.map((annotator, index) => (
                <div key={index} style={styles.listItem}>
                  <div>
                    <div>{annotator.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{annotator.email}</div>
                  </div>
                  <span>{annotator.assignment_count} assignments</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Languages */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Project Languages</h3>
          <div>
            {Object.entries(project_languages).map(([language, count]) => (
              <div key={language} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>{language}</span>
                  <span>{count} projects</span>
                </div>
                <div style={styles.progressBar}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${(count / summary.total_projects) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;