// ChoiceModal.js
import React from 'react';
import { Modal, Button, Card } from 'antd';
import { DashboardOutlined, FileSearchOutlined } from '@ant-design/icons';

const ChoiceModal = ({ visible, onSelect }) => {
  return (
    <Modal
      title="Choose Your Workspace"
      open={visible}
      footer={null}
      closable={false}
      width={600}
    >
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
        <Card
          hoverable
          style={{ width: 200, textAlign: 'center' }}
          onClick={() => onSelect('dashboard')}
        >
          <DashboardOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
          <h3>Annotator Dashboard</h3>
          <p>Work on your assigned annotation tasks</p>
        </Card>
        
        <Card
          hoverable
          style={{ width: 200, textAlign: 'center' }}
          onClick={() => onSelect('validation')}
        >
          <FileSearchOutlined style={{ fontSize: '48px', color: '#52c41a' }} />
          <h3>Segment Validation</h3>
          <p>Validate and edit segments</p>
        </Card>
      </div>
    </Modal>
  );
};

export default ChoiceModal;