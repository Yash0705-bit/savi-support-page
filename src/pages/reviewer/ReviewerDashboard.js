// src/pages/reviewer/ReviewerDashboard.js
import React, { useState, useEffect } from 'react';
import { 
  Card, Table, Tag, Button, Modal, Input, message, 
  Row, Col, Statistic, Progress, Typography, Space, Tooltip,
  Collapse, Tabs, List, Descriptions, Select, Avatar, Badge,
  Layout, Menu, Breadcrumb, Divider, Popconfirm, Spin
} from 'antd';
import { 
  EyeOutlined, CheckOutlined, CloseOutlined, 
  FileTextOutlined, BarChartOutlined, LogoutOutlined,
  SearchOutlined, FilterOutlined, DashboardOutlined,
  UserOutlined, TeamOutlined, BookOutlined
} from '@ant-design/icons';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../auth/auth';
import { logout } from '../../auth/auth';
import { useNavigate } from 'react-router-dom';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;
const { Option } = Select;

const ReviewerDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [groupedAssignments, setGroupedAssignments] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedUSRs, setSelectedUSRs] = useState([]);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [searchFilters, setSearchFilters] = useState({
    project: '',
    chapter: '',
    segment: '',
    status: ''
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    reviewed: 0,
    needsRevision: 0
  });
  const [collapsed, setCollapsed] = useState(false);
  const [visualizationModalOpen, setVisualizationModalOpen] = useState(false);
  const [visualizationUrl, setVisualizationUrl] = useState('');

  const { token } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    message.success('Successfully logged out');
  };

  const calculateStats = (assignments) => {
    let total = assignments.length;
    let pending = 0;
    let reviewed = 0;
    let needsRevision = 0;

    assignments.forEach(assignment => {
      if (assignment.status === 'Under Review') {
        pending++;
      } else if (assignment.status === 'Reviewed') {
        reviewed++;
      } else if (assignment.status === 'Needs Revision') {
        needsRevision++;
      }
    });

    return { total, pending, reviewed, needsRevision };
  };

  const flattenAssignments = (projectsData) => {
    const flatAssignments = [];
    
    projectsData.forEach(project => {
      project.chapters.forEach(chapter => {
        chapter.assignments.forEach(assignment => {
          flatAssignments.push({
            ...assignment,
            project_title: project.title,
            chapter_title: chapter.title,
            annotation_status: assignment.status
          });
        });
      });
    });
    
    return flatAssignments;
  };

  const groupAssignmentsByChapter = (projectsData) => {
    const grouped = {};
    
    projectsData.forEach(project => {
      project.chapters.forEach(chapter => {
        const chapterKey = `${project.title}-${chapter.title}`;
        
        if (!grouped[chapterKey]) {
          grouped[chapterKey] = {
            projectTitle: project.title,
            chapterTitle: chapter.title,
            assignments: [],
            stats: {
              total: 0,
              pending: 0,
              reviewed: 0,
              needsRevision: 0
            }
          };
        }
        
        chapter.assignments.forEach(assignment => {
          grouped[chapterKey].assignments.push({
            ...assignment,
            project_title: project.title,
            chapter_title: chapter.title,
            annotation_status: assignment.status
          });
        });
      });
    });
    
    Object.keys(grouped).forEach(key => {
      grouped[key].stats = calculateStats(grouped[key].assignments);
    });
    
    return grouped;
  };

  useEffect(() => {
    if (!token) return;

    const fetchAssignments = async () => {
      try {
        const response = await axiosInstance.get('/reviewer/dashboard');
        console.log('API response:', response.data);
        
        const projectsData = Array.isArray(response.data) ? response.data : [];
        const flatAssignments = flattenAssignments(projectsData);
        setAssignments(flatAssignments);
        setGroupedAssignments(groupAssignmentsByChapter(projectsData));
        const overallStats = calculateStats(flatAssignments);
        setStats(overallStats);
        
        setLoading(false);
      } catch (error) {
        message.error('Failed to fetch review assignments');
        console.error('Fetch error:', error);
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [token]);

  const filterAssignments = (assignments) => {
    return assignments.filter(assignment => {
      const matchesProject = !searchFilters.project || 
        (assignment.project_title && assignment.project_title.toLowerCase().includes(searchFilters.project.toLowerCase()));
      const matchesChapter = !searchFilters.chapter || 
        (assignment.chapter_title && assignment.chapter_title.toLowerCase().includes(searchFilters.chapter.toLowerCase()));
      const matchesSegment = !searchFilters.segment || 
        (assignment.segment_identifier && assignment.segment_identifier.toLowerCase().includes(searchFilters.segment.toLowerCase()));
      const matchesStatus = !searchFilters.status || 
        (assignment.annotation_status && assignment.annotation_status === searchFilters.status);
      
      return matchesProject && matchesChapter && matchesSegment && matchesStatus;
    });
  };

  const handleReview = async (assignment) => {
    setSelectedAssignment(assignment);
    
    try {
      const usrsWithDetails = [];
      
      for (const usr of assignment.usrs || []) {
        try {
          const response = await axiosInstance.get(`/reviewer/usr/${usr.usr_id}`);
          usrsWithDetails.push(response.data);
        } catch (error) {
          console.error(`Failed to fetch USR ${usr.usr_id}:`, error);
          usrsWithDetails.push({
            error: `Failed to load USR ${usr.usr_id}`,
            usr: { id: usr.usr_id }
          });
        }
      }
      
      setSelectedUSRs(usrsWithDetails);
    } catch (error) {
      message.error('Failed to fetch USR details');
      console.error('USR fetch error:', error);
      setSelectedUSRs([]);
    }
    
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (status) => {
    try {
      await axiosInstance.put(`/reviewer/assignment/${selectedAssignment.assignment_id}/status`, {
        status: status,
        feedback: feedback
      });
      
      message.success(`Assignment marked as ${status}`);
      setReviewModalOpen(false);
      setFeedback('');
      setSelectedUSRs([]);
      
      // Refresh data
      const response = await axiosInstance.get('/reviewer/dashboard');
      const projectsData = Array.isArray(response.data) ? response.data : [];
      const flatAssignments = flattenAssignments(projectsData);
      setAssignments(flatAssignments);
      setGroupedAssignments(groupAssignmentsByChapter(projectsData));
      const overallStats = calculateStats(flatAssignments);
      setStats(overallStats);
      
    } catch (error) {
      message.error('Failed to submit review');
      console.error('Submit review error:', error);
    }
  };

  const handleVisualize = async (usrId) => {
    if (!usrId) {
      message.error('No USR ID provided for visualization');
      return;
    }

    try {
      const response = await axiosInstance.get(`/reviewer/visualize_usr/${usrId}`, {
        responseType: 'blob'
      });
      
      const imageUrl = URL.createObjectURL(response.data);
      setVisualizationUrl(imageUrl);
      setVisualizationModalOpen(true);
    } catch (error) {
      message.error('Failed to generate visualization');
      console.error('Visualization error:', error);
    }
  };

  const renderUSRDetails = (usrData) => {
    if (usrData.error) {
      return <p style={{ color: 'red' }}>{usrData.error}</p>;
    }

    const { usr, segment } = usrData;
    
    const formatUSRToCustomFormat = (usr, segment) => {
      let usrText = `<segment_id=${segment.segment_id || segment.id}>\n`;
      usrText += `#${segment.text}\n`;
      
      const allIndices = new Set([
        ...usr.lexical_info.map(li => li.index),
        ...usr.dependency_info.map(di => di.index),
        ...usr.discourse_coref_info.map(dci => dci.index),
        ...usr.construction_info.map(ci => ci.index)
      ]);
      
      const sortedIndices = Array.from(allIndices).sort((a, b) => a - b);
      
      sortedIndices.forEach(index => {
        const lex = usr.lexical_info.find(li => li.index === index) || {};
        
        const depInfo = usr.dependency_info
          .filter(d => d.index === index)
          .map(d => {
            if (d.head_index === null && d.relation === '-') return '-';
            return `${d.head_index || 'null'}:${d.relation}`;
          })
          .join(' ') || '-';
        
        const corefInfo = usr.discourse_coref_info
          .filter(d => d.index === index)
          .map(d => {
            if (d.head_index === null && d.relation === '-') return '-';
            return `${d.head_index || 'null'}:${d.relation}`;
          })
          .join(' ') || '-';
        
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

    const formattedUSR = formatUSRToCustomFormat(usr, segment);

    return (
      <div>
        <Tabs defaultActiveKey="custom" style={{ marginTop: 16 }}>
          <TabPane tab="Custom Format" key="custom">
            <div style={{
              backgroundColor: '#f5f5f5',
              padding: '12px',
              borderRadius: '4px',
              fontFamily: 'monospace',
              whiteSpace: 'pre-wrap',
              overflow: 'auto',
              maxHeight: '400px'
            }}>
              {formattedUSR}
            </div>
          </TabPane>
          
          <TabPane tab="Detailed View" key="detailed">
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="USR ID">{usr.id}</Descriptions.Item>
              <Descriptions.Item label="Sentence Type">{usr.sentence_type}</Descriptions.Item>
              <Descriptions.Item label="Segment Text">{segment.text}</Descriptions.Item>
              <Descriptions.Item label="WX Text">{segment.wxtext}</Descriptions.Item>
              <Descriptions.Item label="English Text">{segment.englishtext}</Descriptions.Item>
            </Descriptions>

            <Tabs defaultActiveKey="lexical" style={{ marginTop: 16 }}>
              <TabPane tab="Lexical Info" key="lexical">
                <List
                  size="small"
                  dataSource={usr.lexical_info}
                  renderItem={item => (
                    <List.Item>
                      <div>
                        <strong>Concept:</strong> {item.concept}<br />
                        <strong>Index:</strong> {item.index}<br />
                        <strong>Category:</strong> {item.semantic_category}<br />
                        <strong>Morpho-semantic:</strong> {item.morpho_semantic}<br />
                        <strong>Speaker's View:</strong> {item.speakers_view}
                      </div>
                    </List.Item>
                  )}
                />
              </TabPane>

              <TabPane tab="Dependency Info" key="dependency">
                <List
                  size="small"
                  dataSource={usr.dependency_info}
                  renderItem={item => (
                    <List.Item>
                      <div>
                        <strong>Concept:</strong> {item.concept}<br />
                        <strong>Index:</strong> {item.index}<br />
                        <strong>Head Index:</strong> {item.head_index}<br />
                        <strong>Relation:</strong> {item.relation}
                      </div>
                    </List.Item>
                  )}
                />
              </TabPane>

              <TabPane tab="Discourse Info" key="discourse">
                <List
                  size="small"
                  dataSource={usr.discourse_coref_info}
                  renderItem={item => (
                    <List.Item>
                      <div>
                        <strong>Concept:</strong> {item.concept}<br />
                        <strong>Index:</strong> {item.index}<br />
                        <strong>Head Index:</strong> {item.head_index}<br />
                        <strong>Relation:</strong> {item.relation}
                      </div>
                    </List.Item>
                  )}
                />
              </TabPane>

              <TabPane tab="Construction Info" key="construction">
                <List
                  size="small"
                  dataSource={usr.construction_info}
                  renderItem={item => (
                    <List.Item>
                      <div>
                        <strong>Concept:</strong> {item.concept}<br />
                        <strong>Index:</strong> {item.index}<br />
                        <strong>CXN Index:</strong> {item.cxn_index}<br />
                        <strong>Component Type:</strong> {item.component_type}
                      </div>
                    </List.Item>
                  )}
                />
              </TabPane>

              <TabPane tab="Sentence Type" key="sentenceType">
                {usr.sentence_type_info ? (
                  <Descriptions bordered size="small" column={1}>
                    <Descriptions.Item label="Sentence Type">
                      {usr.sentence_type_info.sentence_type}
                    </Descriptions.Item>
                    <Descriptions.Item label="Scope">
                      {usr.sentence_type_info.scope}
                    </Descriptions.Item>
                  </Descriptions>
                ) : (
                  <p>No sentence type information available</p>
                )}
              </TabPane>
            </Tabs>
          </TabPane>
        </Tabs>
      </div>
    );
  };

  const columns = [
    {
      title: 'Project',
      dataIndex: 'project_title',
      key: 'project_title',
      width: 150,
      ellipsis: true,
      render: (text) => text || 'Unknown'
    },
    {
      title: 'Chapter',
      dataIndex: 'chapter_title',
      key: 'chapter_title',
      width: 150,
      ellipsis: true,
      render: (text) => text || 'Unknown'
    },
    {
      title: 'Segment ID',
      dataIndex: 'segment_identifier',
      key: 'segment_identifier',
      width: 120,
      render: (text) => text || 'N/A'
    },
    {
      title: 'Segment Text',
      dataIndex: 'segment_text',
      key: 'segment_text',
      width: 200,
      render: text => (
        <Tooltip title={text || 'No text available'}>
          <span style={{
            maxWidth: '200px', 
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            whiteSpace: 'nowrap', 
            display: 'inline-block'
          }}>
            {text || 'No text available'}
          </span>
        </Tooltip>
      )
    },
    {
      title: 'Annotator',
      dataIndex: 'annotator_name',
      key: 'annotator_name',
      width: 150,
      render: (name, record) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar size="small" icon={<UserOutlined />} style={{ marginRight: 8 }} />
          {name || `User ${record.annotator_id || 'Unknown'}`}
        </div>
      )
    },
    {
      title: 'USRs',
      dataIndex: 'usrs',
      key: 'usrs',
      width: 100,
      render: (usrs) => (
        <Badge 
          count={usrs ? usrs.length : 0} 
          showZero 
          color={usrs && usrs.length > 0 ? '#1890ff' : '#ccc'}
        />
      )
    },
    {
      title: 'Status',
      dataIndex: 'annotation_status',
      key: 'annotation_status',
      width: 120,
      render: status => {
        let color, text;
        switch(status) {
          case 'Under Review':
            color = 'orange';
            text = 'Under Review';
            break;
          case 'Reviewed':
            color = 'green';
            text = 'Reviewed';
            break;
          case 'Needs Revision':
            color = 'red';
            text = 'Needs Revision';
            break;
          default:
            color = 'default';
            text = status || 'Unknown';
        }
        return <Tag color={color}>{text}</Tag>;
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space>
          <Tooltip title="Review">
            <Button 
              type="primary" 
              size="small" 
              icon={<EyeOutlined />} 
              onClick={() => handleReview(record)}
            />
          </Tooltip>
          <Tooltip title="Visualize">
            <Button 
              size="small" 
              icon={<BarChartOutlined />} 
              onClick={() => handleVisualize(record.usrs?.[0]?.usr_id)}
              disabled={!record.usrs || record.usrs.length === 0}
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  const renderChapterCards = () => {
    if (loading) {
      return (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <Spin size="large" />
          <p>Loading review assignments...</p>
        </div>
      );
    }

    if (Object.keys(groupedAssignments).length === 0) {
      return (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>No review assignments found.</p>
          </div>
        </Card>
      );
    }

    return Object.values(groupedAssignments).map((chapter, index) => {
      const filteredAssignments = filterAssignments(chapter.assignments);
      
      const collapseItems = [
        {
          key: '1',
          label: `Assignments (${filteredAssignments.length})`,
          children: (
            <Table
              columns={columns}
              dataSource={filteredAssignments.map(assignment => ({
                ...assignment,
                key: assignment.assignment_id || Math.random()
              }))}
              rowKey="key"
              pagination={false}
              scroll={{ x: 1000 }}
              size="small"
            />
          )
        }
      ];

      const completionPercent = Math.round((chapter.stats.reviewed / chapter.stats.total) * 100);
      
      return (
        <Card 
          key={index} 
          title={
            <div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <BookOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                <Title level={4} style={{ margin: 0 }}>{chapter.projectTitle}</Title>
              </div>
              <Text type="secondary">
                <TeamOutlined style={{ marginRight: 4 }} />
                Chapter: {chapter.chapterTitle}
              </Text>
            </div>
          } 
          style={{ marginBottom: 16, borderRadius: 8 }}
          extra={
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Progress 
                percent={completionPercent} 
                size="small" 
                style={{ width: 100, marginRight: 16 }} 
                status={completionPercent === 100 ? 'success' : 'active'}
              />
              <Badge count={filteredAssignments.length} showZero />
            </div>
          }
        >
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Statistic title="Total" value={chapter.stats.total} prefix={<FileTextOutlined />} />
            </Col>
            <Col span={6}>
              <Statistic 
                title="Pending" 
                value={chapter.stats.pending} 
                valueStyle={{ color: '#faad14' }} 
                prefix={<FileTextOutlined />} 
              />
            </Col>
            <Col span={6}>
              <Statistic 
                title="Reviewed" 
                value={chapter.stats.reviewed} 
                valueStyle={{ color: '#52c41a' }} 
                prefix={<FileTextOutlined />} 
              />
            </Col>
            <Col span={6}>
              <Statistic 
                title="Needs Revision" 
                value={chapter.stats.needsRevision} 
                valueStyle={{ color: '#f5222d' }} 
                prefix={<FileTextOutlined />} 
              />
            </Col>
          </Row>
          
          <Collapse defaultActiveKey={['1']} items={collapseItems} />
        </Card>
      );
    });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={setCollapsed}
        theme="light"
        style={{
          boxShadow: '2px 0 6px rgba(0,21,41,.05)'
        }}
      >
        <div style={{ 
          height: 64, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <DashboardOutlined style={{ fontSize: 24, color: '#1890ff', marginRight: 8 }} />
          {!collapsed && <span style={{ fontWeight: 'bold' }}>Reviewer Portal</span>}
        </div>
        <Menu theme="light" defaultSelectedKeys={['1']} mode="inline">
          <Menu.Item key="1" icon={<FileTextOutlined />}>
            Review Assignments
          </Menu.Item>
          <Menu.Item key="2" icon={<TeamOutlined />} disabled>
            Annotators
          </Menu.Item>
          <Menu.Item key="3" icon={<BookOutlined />} disabled>
            Projects
          </Menu.Item>
        </Menu>
      </Sider>
      <Layout>
        <Header style={{ 
          padding: '0 24px', 
          background: '#fff',
          boxShadow: '0 1px 4px rgba(0,21,41,.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Reviewer Dashboard</Title>
          </div>
          <Popconfirm
            title="Are you sure you want to logout?"
            onConfirm={handleLogout}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" icon={<LogoutOutlined />}>
              Logout
            </Button>
          </Popconfirm>
        </Header>
        <Content style={{ margin: '24px' }}>
          <Breadcrumb style={{ marginBottom: 24 }}>
            <Breadcrumb.Item>
              <DashboardOutlined />
              <span>Dashboard</span>
            </Breadcrumb.Item>
            <Breadcrumb.Item>Review Assignments</Breadcrumb.Item>
          </Breadcrumb>
          
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card bordered={false} hoverable>
                <Statistic
                  title="Total Assignments"
                  value={stats.total}
                  prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card bordered={false} hoverable>
                <Statistic
                  title="Pending Review"
                  value={stats.pending}
                  valueStyle={{ color: '#faad14' }}
                  prefix={<FileTextOutlined style={{ color: '#faad14' }} />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card bordered={false} hoverable>
                <Statistic
                  title="Reviewed"
                  value={stats.reviewed}
                  valueStyle={{ color: '#52c41a' }}
                  prefix={<FileTextOutlined style={{ color: '#52c41a' }} />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card bordered={false} hoverable>
                <Statistic
                  title="Needs Revision"
                  value={stats.needsRevision}
                  valueStyle={{ color: '#f5222d' }}
                  prefix={<FileTextOutlined style={{ color: '#f5222d' }} />}
                />
              </Card>
            </Col>
          </Row>

          <Card 
            title={
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <FilterOutlined style={{ marginRight: 8 }} />
                Search Filters
              </div>
            }
            style={{ marginBottom: 24, borderRadius: 8 }}
            extra={
              <Button 
                type="text" 
                icon={<SearchOutlined />} 
                onClick={() => {
                  // Refresh data with filters
                  const filtered = filterAssignments(assignments);
                  const newStats = calculateStats(filtered);
                  setStats(newStats);
                }}
              >
                Apply Filters
              </Button>
            }
          >
            <Row gutter={16}>
              <Col span={6}>
                <Input
                  placeholder="Search by Project"
                  value={searchFilters.project}
                  onChange={(e) => setSearchFilters({...searchFilters, project: e.target.value})}
                  allowClear
                  prefix={<SearchOutlined />}
                />
              </Col>
              <Col span={6}>
                <Input
                  placeholder="Search by Chapter"
                  value={searchFilters.chapter}
                  onChange={(e) => setSearchFilters({...searchFilters, chapter: e.target.value})}
                  allowClear
                  prefix={<SearchOutlined />}
                />
              </Col>
              <Col span={6}>
                <Input
                  placeholder="Search by Segment ID"
                  value={searchFilters.segment}
                  onChange={(e) => setSearchFilters({...searchFilters, segment: e.target.value})}
                  allowClear
                  prefix={<SearchOutlined />}
                />
              </Col>
              <Col span={6}>
                <Select
                  placeholder="Filter by Status"
                  value={searchFilters.status}
                  onChange={(value) => setSearchFilters({...searchFilters, status: value})}
                  allowClear
                  style={{ width: '100%' }}
                >
                  <Option value="Under Review">Under Review</Option>
                  <Option value="Reviewed">Reviewed</Option>
                  <Option value="Needs Revision">Needs Revision</Option>
                </Select>
              </Col>
            </Row>
          </Card>
          
          {renderChapterCards()}

          <Modal
            title={
              <div>
                <EyeOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                Review Assignment - {selectedAssignment?.segment_identifier || 'Unknown'}
              </div>
            }
            open={reviewModalOpen}
            width="90%"
            style={{ top: 20 }}
            onCancel={() => {
              setReviewModalOpen(false);
              setSelectedUSRs([]);
            }}
            footer={[
              <Button key="cancel" onClick={() => {
                setReviewModalOpen(false);
                setSelectedUSRs([]);
              }}>
                Cancel
              </Button>,
              <Button 
                key="needsRevision" 
                type="primary" 
                danger 
                icon={<CloseOutlined />}
                onClick={() => handleSubmitReview('Needs Revision')}
              >
                Needs Revision
              </Button>,
              <Button 
                key="approved" 
                type="primary" 
                icon={<CheckOutlined />}
                onClick={() => handleSubmitReview('Reviewed')}
              >
                Mark as Reviewed
              </Button>
            ]}
          >
            {selectedAssignment && (
              <div>
                <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
                  <Descriptions.Item label="Project">{selectedAssignment.project_title}</Descriptions.Item>
                  <Descriptions.Item label="Chapter">{selectedAssignment.chapter_title}</Descriptions.Item>
                  <Descriptions.Item label="Segment ID">{selectedAssignment.segment_identifier}</Descriptions.Item>
                  <Descriptions.Item label="Annotator">
                    {selectedAssignment.annotator_name || `User ${selectedAssignment.annotator_id || 'Unknown'}`}
                  </Descriptions.Item>
                  <Descriptions.Item label="Segment Text" span={2}>
                    {selectedAssignment.segment_text}
                  </Descriptions.Item>
                </Descriptions>

                <Tabs defaultActiveKey="usrs">
                  {selectedUSRs.map((usrData, index) => (
                    <TabPane 
                      key={index} 
                      tab={`USR ${usrData.usr?.id || index + 1}${usrData.error ? ' (Error)' : ''}`}
                    >
                      {renderUSRDetails(usrData)}
                    </TabPane>
                  ))}
                  
                  {selectedUSRs.length === 0 && (
                    <TabPane key="no-usrs" tab="No USRs">
                      <div style={{ textAlign: 'center', padding: '40px' }}>
                        <FileTextOutlined style={{ fontSize: 48, color: '#ccc', marginBottom: 16 }} />
                        <p>No USRs found for this segment</p>
                      </div>
                    </TabPane>
                  )}
                </Tabs>

                <Divider />

                <div style={{ marginTop: 24 }}>
                  <Title level={5}>Feedback</Title>
                  <TextArea
                    rows={4}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Provide feedback for the annotator..."
                  />
                </div>
              </div>
            )}
          </Modal>

          <Modal
            title="Visualization"
            open={visualizationModalOpen}
            onCancel={() => setVisualizationModalOpen(false)}
            footer={null}
            width="80%"
          >
            <div style={{ textAlign: 'center' }}>
              <img src={visualizationUrl} alt="USR Visualization" style={{ maxWidth: '100%' }} />
            </div>
          </Modal>
        </Content>
      </Layout>
    </Layout>
  );
};

export default ReviewerDashboard;