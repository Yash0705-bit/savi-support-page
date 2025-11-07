import React, { useState, useEffect } from 'react';
import { Table, Card, Tag, Button, Modal, Form, Input, Select, message, Typography, Space, Tooltip } from 'antd';
import { CommentOutlined, MessageOutlined, EyeOutlined } from '@ant-design/icons';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../authContext';

const { Title } = Typography;
const { Option } = Select;

const FeedbackPage = () => {
  const [myFeedbacks, setMyFeedbacks] = useState([]);
  const [segmentFeedbacks, setSegmentFeedbacks] = useState([]);
  const [viewFeedbackModalOpen, setViewFeedbackModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackType, setFeedbackType] = useState('general');
  const [selectedSegmentForFeedback, setSelectedSegmentForFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;
    fetchMyFeedbacks();
  }, [token]);

  const fetchMyFeedbacks = async () => {
    try {
      const response = await axiosInstance.get('/annotator/my_feedback');
      setMyFeedbacks(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch feedbacks:', error);
      setLoading(false);
    }
  };

  const fetchSegmentFeedbacks = async (segmentId) => {
    try {
      const response = await axiosInstance.get(`/annotator/segment/${segmentId}/feedback`);
      setSegmentFeedbacks(response.data);
      setViewFeedbackModalOpen(true);
    } catch (error) {
      console.error('Failed to fetch segment feedbacks:', error);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim()) {
      message.error('Please enter feedback text');
      return;
    }

    try {
      await axiosInstance.post(`/annotator/segment/${selectedSegmentForFeedback.id}/feedback`, {
        feedback_text: feedbackText,
        feedback_type: feedbackType
      });
      
      message.success('Feedback submitted successfully');
      setFeedbackModalOpen(false);
      setFeedbackText('');
      setFeedbackType('general');
      setSelectedSegmentForFeedback(null);
      
      // Refresh feedback list
      await fetchMyFeedbacks();
    } catch (error) {
      message.error('Failed to submit feedback');
      console.error('Feedback submission error:', error);
    }
  };

  const columns = [
    {
      title: 'Segment ID',
      dataIndex: 'segment_identifier',
      key: 'segment_identifier',
      width: 120,
    },
    {
      title: 'Segment Text',
      dataIndex: 'segment_text',
      key: 'segment_text',
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      )
    },
    {
      title: 'Project',
      dataIndex: 'project_title',
      key: 'project_title',
      width: 120,
    },
    {
      title: 'Chapter',
      dataIndex: 'chapter_title',
      key: 'chapter_title',
      width: 120,
    },
    {
      title: 'Type',
      dataIndex: 'feedback_type',
      key: 'feedback_type',
      width: 100,
      render: (type) => (
        <Tag color={
          type === 'technical' ? 'red' :
          type === 'content' ? 'blue' :
          type === 'suggestion' ? 'green' : 'default'
        }>
          {type}
        </Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={status === 'open' ? 'orange' : 'green'}>
          {status}
        </Tag>
      )
    },
    {
      title: 'Submitted',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date) => new Date(date).toLocaleString()
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button 
          type="link" 
          size="small"
          onClick={() => fetchSegmentFeedbacks(record.segment_id)}
        >
          View All
        </Button>
      )
    }
  ];

  return (
    <div style={{ padding: 24, minHeight: '100vh', background: '#f0f2f5' }}>
      <Title level={2}>Segment Feedback</Title>
      
      <Card title="My Feedback Submissions">
        <Table
          columns={columns}
          dataSource={myFeedbacks}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          size="small"
          loading={loading}
          locale={{ emptyText: 'You haven\'t submitted any feedback yet' }}
        />
      </Card>

      {/* Submit Feedback Modal */}
      <Modal
        title={`Submit Feedback for Segment: ${selectedSegmentForFeedback?.identifier}`}
        open={feedbackModalOpen}
        onCancel={() => {
          setFeedbackModalOpen(false);
          setFeedbackText('');
          setFeedbackType('general');
          setSelectedSegmentForFeedback(null);
        }}
        onOk={handleSubmitFeedback}
        okText="Submit Feedback"
      >
        <div style={{ marginBottom: 16 }}>
          <p><strong>Segment Text:</strong> {selectedSegmentForFeedback?.text}</p>
        </div>
        
        <Form layout="vertical">
          <Form.Item label="Feedback Type" required>
            <Select
              value={feedbackType}
              onChange={setFeedbackType}
              style={{ width: '100%' }}
            >
              <Option value="general">General Feedback</Option>
              <Option value="technical">Technical Issue</Option>
              <Option value="content">Content Question</Option>
              <Option value="suggestion">Suggestion</Option>
            </Select>
          </Form.Item>
          
          <Form.Item label="Feedback" required>
            <Input.TextArea
              rows={4}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Please provide your feedback about this segment..."
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* View Feedback Modal */}
      <Modal
        title={`Feedback for Segment: ${segmentFeedbacks[0]?.segment_identifier || 'Unknown'}`}
        open={viewFeedbackModalOpen}
        onCancel={() => setViewFeedbackModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setViewFeedbackModalOpen(false)}>
            Close
          </Button>
        ]}
        width={700}
      >
        {segmentFeedbacks.length === 0 ? (
          <p>No feedback available for this segment.</p>
        ) : (
          <div>
            <p><strong>Segment Text:</strong> {segmentFeedbacks[0]?.segment_text}</p>
            
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {segmentFeedbacks.map((feedback, index) => (
                <Card 
                  key={feedback.id} 
                  size="small" 
                  style={{ 
                    marginBottom: 12,
                    backgroundColor: feedback.is_own_feedback ? '#f0f9ff' : '#f9f9f9'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Tag color={
                      feedback.feedback_type === 'technical' ? 'red' :
                      feedback.feedback_type === 'content' ? 'blue' :
                      feedback.feedback_type === 'suggestion' ? 'green' : 'default'
                    }>
                      {feedback.feedback_type}
                    </Tag>
                    <span>
                      {new Date(feedback.created_at).toLocaleString()}
                      {feedback.is_own_feedback && <Tag color="blue" style={{ marginLeft: 8 }}>Your Feedback</Tag>}
                    </span>
                  </div>
                  <p>{feedback.feedback_text}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                    <span>Status: <Tag color={feedback.status === 'open' ? 'orange' : 'green'}>{feedback.status}</Tag></span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default FeedbackPage;