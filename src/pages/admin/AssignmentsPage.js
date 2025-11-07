import { useState, useEffect } from "react";
import axios from "../../api/axiosInstance";
import Navbar from "../../components/Navbar";
import { 
  Card, 
  Table, 
  Tag, 
  Collapse, 
  List, 
  Typography, 
  Row, 
  Col, 
  Statistic,
  Progress,
  Space,
  Divider,
  Tabs,
  Badge
} from 'antd';
import {
  UserOutlined,
  ProjectOutlined,
  BookOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  FileTextOutlined,
  DatabaseOutlined,
  CodeOutlined
} from '@ant-design/icons';

const { Panel } = Collapse;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

const AssignmentsPage = () => {
  const [segmentAssignments, setSegmentAssignments] = useState([]);
  const [usrAssignments, setUsrAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePanels, setActivePanels] = useState([]);
  const [activeTab, setActiveTab] = useState("segments");
  const [stats, setStats] = useState({
    totalSegmentAssignments: 0,
    totalUsrAssignments: 0,
    segmentCompleted: 0,
    segmentInProgress: 0,
    segmentRejected: 0,
    usrCompleted: 0,
    usrInProgress: 0,
    usrRejected: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get("/admin/assignments");
      const { segmentAssignments: segments, usrAssignments: usrs } = transformData(response.data);
      setSegmentAssignments(segments);
      setUsrAssignments(usrs);
      calculateStats(segments, usrs);
    } catch (err) {
      setError("Failed to fetch assignments data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (segments, usrs) => {
    // Segment assignments stats
    let totalSegments = 0;
    let segmentCompleted = 0;
    let segmentInProgress = 0;
    let segmentRejected = 0;

    segments.forEach(user => {
      user.projects.forEach(project => {
        project.chapters.forEach(chapter => {
          chapter.assignments.forEach(assignment => {
            totalSegments++;
            if (assignment.annotation_status === "Completed") segmentCompleted++;
            if (assignment.annotation_status === "In Progress") segmentInProgress++;
            if (assignment.annotation_status === "Rejected") segmentRejected++;
          });
        });
      });
    });

    // USR assignments stats
    let totalUsrs = 0;
    let usrCompleted = 0;
    let usrInProgress = 0;
    let usrRejected = 0;

    usrs.forEach(user => {
      user.projects.forEach(project => {
        project.chapters.forEach(chapter => {
          chapter.assignments.forEach(assignment => {
            totalUsrs++;
            if (assignment.annotation_status === "Completed") usrCompleted++;
            if (assignment.annotation_status === "In Progress") usrInProgress++;
            if (assignment.annotation_status === "Rejected") usrRejected++;
          });
        });
      });
    });

    setStats({
      totalSegmentAssignments: totalSegments,
      totalUsrAssignments: totalUsrs,
      segmentCompleted,
      segmentInProgress,
      segmentRejected,
      usrCompleted,
      usrInProgress,
      usrRejected
    });
  };

  const transformData = (apiData) => {
    const segmentUsersMap = {};
    const usrUsersMap = {};

    apiData.forEach(userGroup => {
      const userKey = userGroup.annotator;
      
      // Initialize user maps if they don't exist
      if (!segmentUsersMap[userKey]) {
        segmentUsersMap[userKey] = {
          userName: userGroup.annotator,
          userId: userGroup.details.annotator_id,
          projects: {}
        };
      }
      
      if (!usrUsersMap[userKey]) {
        usrUsersMap[userKey] = {
          userName: userGroup.annotator,
          userId: userGroup.details.annotator_id,
          projects: {}
        };
      }

      userGroup.details.assignments.forEach(assignment => {
        const targetMap = assignment.assign_lexical || assignment.assign_dependency || 
                         assignment.assign_discourse || assignment.assign_construction ? 
                         usrUsersMap : segmentUsersMap;

        if (!targetMap[userKey].projects[assignment.project_title]) {
          targetMap[userKey].projects[assignment.project_title] = {
            projectTitle: assignment.project_title,
            chapters: {}
          };
        }

        if (!targetMap[userKey].projects[assignment.project_title].chapters[assignment.chapter_title]) {
          targetMap[userKey].projects[assignment.project_title].chapters[assignment.chapter_title] = {
            chapterTitle: assignment.chapter_title,
            assignments: []
          };
        }

        targetMap[userKey].projects[assignment.project_title].chapters[assignment.chapter_title].assignments.push(assignment);
      });
    });

    return {
      segmentAssignments: Object.values(segmentUsersMap).map(user => ({
        ...user,
        projects: Object.values(user.projects).map(project => ({
          ...project,
          chapters: Object.values(project.chapters)
        }))
      })),
      usrAssignments: Object.values(usrUsersMap).map(user => ({
        ...user,
        projects: Object.values(user.projects).map(project => ({
          ...project,
          chapters: Object.values(project.chapters)
        }))
      }))
    };
  };

  const getStatusTag = (status) => {
    let color = 'blue';
    let icon = <SyncOutlined spin />;
    
    if (status === "Completed") {
      color = 'green';
      icon = <CheckCircleOutlined />;
    }
    if (status === "In Progress") {
      color = 'orange';
      icon = <SyncOutlined spin />;
    }
    if (status === "Rejected") {
      color = 'red';
      icon = <CloseCircleOutlined />;
    }
    
    return (
      <Tag icon={icon} color={color}>
        {status}
      </Tag>
    );
  };

  const getSectionTags = (assignment) => {
    return (
      <Space size="small">
        {assignment.assign_lexical && <Tag color="blue">Lexical</Tag>}
        {assignment.assign_dependency && <Tag color="green">Dependency</Tag>}
        {assignment.assign_discourse && <Tag color="orange">Discourse</Tag>}
        {assignment.assign_construction && <Tag color="purple">Construction</Tag>}
      </Space>
    );
  };

  const getAssignmentType = (assignment) => {
    if (assignment.assign_lexical || assignment.assign_dependency || 
        assignment.assign_discourse || assignment.assign_construction) {
      return "USR Assignment";
    }
    return "Segment Assignment";
  };

  const assignmentColumns = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (_, assignment) => (
        <Tag color={getAssignmentType(assignment) === "USR Assignment" ? "purple" : "blue"}>
          {getAssignmentType(assignment)}
        </Tag>
      ),
      width: 120,
    },
    {
      title: 'Project',
      dataIndex: 'project_title',
      key: 'project_title',
      render: (text) => <Text strong>{text}</Text>,
      width: 150,
    },
    {
      title: 'Chapter',
      dataIndex: 'chapter_title',
      key: 'chapter_title',
      width: 120,
    },
    {
      title: 'Sentence ID',
      dataIndex: 'sentence_identifier',
      key: 'sentence_identifier',
      width: 100,
    },
    {
      title: 'Segment ID',
      dataIndex: 'segment_identifier',
      key: 'segment_identifier',
      width: 100,
    },
    {
      title: 'Status',
      dataIndex: 'annotation_status',
      key: 'status',
      render: (status) => getStatusTag(status),
      width: 100,
    },
    {
      title: 'Sections',
      key: 'sections',
      render: (_, assignment) => getSectionTags(assignment),
      width: 150,
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => date ? new Date(date).toLocaleDateString() : '-',
      width: 100,
    },
  ];

  const renderAssignmentsTable = (assignmentsData) => {
    return (
      <Collapse 
        accordion
        activeKey={activePanels}
        onChange={(keys) => setActivePanels(keys)}
        expandIconPosition="end"
      >
        {assignmentsData.map((user, userIndex) => {
          const userAssignmentsCount = user.projects.reduce((total, project) => 
            total + project.chapters.reduce((chapTotal, chapter) => 
              chapTotal + chapter.assignments.length, 0), 0);
          
          if (userAssignmentsCount === 0) return null;
          
          return (
            <Panel 
              header={
                <Space>
                  <UserOutlined />
                  <Text strong>{user.userName}</Text>
                </Space>
              }
              key={`user-${user.userId}`}
              extra={
                <Space>
                  <Tag>{user.projects.length} projects</Tag>
                  <Tag>{user.projects.reduce((total, project) => total + project.chapters.length, 0)} chapters</Tag>
                  <Tag>{userAssignmentsCount} assignments</Tag>
                </Space>
              }
            >
              <Collapse accordion>
                {user.projects.map((project, projectIndex) => {
                  const projectAssignmentsCount = project.chapters.reduce((total, chapter) => 
                    total + chapter.assignments.length, 0);
                  
                  if (projectAssignmentsCount === 0) return null;
                  
                  return (
                    <Panel 
                      header={
                        <Space>
                          <ProjectOutlined />
                          <Text strong>{project.projectTitle}</Text>
                        </Space>
                      }
                      key={`project-${user.userId}-${projectIndex}`}
                      extra={
                        <Space>
                          <Tag>{project.chapters.length} chapters</Tag>
                          <Tag>{projectAssignmentsCount} assignments</Tag>
                        </Space>
                      }
                    >
                      <List
                        itemLayout="vertical"
                        dataSource={project.chapters}
                        renderItem={(chapter, chapterIndex) => {
                          if (chapter.assignments.length === 0) return null;
                          
                          return (
                            <List.Item key={`chapter-${user.userId}-${projectIndex}-${chapterIndex}`}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                                <Space>
                                  <BookOutlined />
                                  <Text strong>{chapter.chapterTitle}</Text>
                                </Space>
                                <Tag>{chapter.assignments.length} assignments</Tag>
                              </div>
                              <Table
                                columns={assignmentColumns}
                                dataSource={chapter.assignments}
                                rowKey="id"
                                pagination={false}
                                bordered
                                size="small"
                                scroll={{ x: 1000 }}
                                style={{ marginTop: 8 }}
                              />
                            </List.Item>
                          );
                        }}
                      />
                    </Panel>
                  );
                })}
              </Collapse>
            </Panel>
          );
        })}
      </Collapse>
    );
  };

  if (loading) return (
    <div>
      <Navbar />
      <div style={{ padding: '24px' }}>Loading assignments...</div>
    </div>
  );
  
  if (error) return (
    <div>
      <Navbar />
      <div style={{ padding: '24px' }}>Error: {error}</div>
    </div>
  );

  return (
    <div>
      <Navbar />
      <div style={{ padding: '24px', minHeight: '100vh' }}>
        <Card>
          <Title level={2}>
            <FileTextOutlined /> Assignment Management
          </Title>
          <Text type="secondary">View assignments organized by type (Segment vs USR) and by User → Project → Chapter</Text>
          
          <Divider />
          
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab}
            type="card"
          >
            <TabPane 
              tab={
                <span>
                  <DatabaseOutlined />
                  Segment Assignments
                  <Badge 
                    count={stats.totalSegmentAssignments} 
                    style={{ backgroundColor: '#1890ff', marginLeft: 8 }} 
                  />
                </span>
              } 
              key="segments"
            >
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="Total Segment Assignments"
                      value={stats.totalSegmentAssignments}
                      prefix={<DatabaseOutlined />}
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="Completed"
                      value={stats.segmentCompleted}
                      valueStyle={{ color: '#3f8600' }}
                      prefix={<CheckCircleOutlined />}
                    />
                    <Progress 
                      percent={stats.totalSegmentAssignments ? Math.round((stats.segmentCompleted / stats.totalSegmentAssignments) * 100) : 0} 
                      size="small" 
                      status="active" 
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="In Progress"
                      value={stats.segmentInProgress}
                      valueStyle={{ color: '#fa8c16' }}
                      prefix={<SyncOutlined />}
                    />
                    <Progress 
                      percent={stats.totalSegmentAssignments ? Math.round((stats.segmentInProgress / stats.totalSegmentAssignments) * 100) : 0} 
                      size="small" 
                      status="active" 
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="Rejected"
                      value={stats.segmentRejected}
                      valueStyle={{ color: '#cf1322' }}
                      prefix={<CloseCircleOutlined />}
                    />
                    <Progress 
                      percent={stats.totalSegmentAssignments ? Math.round((stats.segmentRejected / stats.totalSegmentAssignments) * 100) : 0} 
                      size="small" 
                      status="active" 
                    />
                  </Card>
                </Col>
              </Row>

              {renderAssignmentsTable(segmentAssignments)}
            </TabPane>

            <TabPane 
              tab={
                <span>
                  <CodeOutlined />
                  USR Assignments
                  <Badge 
                    count={stats.totalUsrAssignments} 
                    style={{ backgroundColor: '#722ed1', marginLeft: 8 }} 
                  />
                </span>
              } 
              key="usrs"
            >
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="Total USR Assignments"
                      value={stats.totalUsrAssignments}
                      prefix={<CodeOutlined />}
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="Completed"
                      value={stats.usrCompleted}
                      valueStyle={{ color: '#3f8600' }}
                      prefix={<CheckCircleOutlined />}
                    />
                    <Progress 
                      percent={stats.totalUsrAssignments ? Math.round((stats.usrCompleted / stats.totalUsrAssignments) * 100) : 0} 
                      size="small" 
                      status="active" 
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="In Progress"
                      value={stats.usrInProgress}
                      valueStyle={{ color: '#fa8c16' }}
                      prefix={<SyncOutlined />}
                    />
                    <Progress 
                      percent={stats.totalUsrAssignments ? Math.round((stats.usrInProgress / stats.totalUsrAssignments) * 100) : 0} 
                      size="small" 
                      status="active" 
                    />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <Statistic
                      title="Rejected"
                      value={stats.usrRejected}
                      valueStyle={{ color: '#cf1322' }}
                      prefix={<CloseCircleOutlined />}
                    />
                    <Progress 
                      percent={stats.totalUsrAssignments ? Math.round((stats.usrRejected / stats.totalUsrAssignments) * 100) : 0} 
                      size="small" 
                      status="active" 
                    />
                  </Card>
                </Col>
              </Row>

              {renderAssignmentsTable(usrAssignments)}
            </TabPane>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default AssignmentsPage;