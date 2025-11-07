import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "../../api/axiosInstance";
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import Navbar from "../../components/Navbar";
import {
  PlusOutlined,
  DeleteOutlined,
  CheckOutlined,
  CloseOutlined,
  UserOutlined,
  MailOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  LockOutlined
} from '@ant-design/icons';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Tabs, message, Space, Divider } from 'antd';

const { Option } = Select;
const { TabPane } = Tabs;

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form] = Form.useForm();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("approved");

  useEffect(() => {
    fetchUsers();
    if (activeTab === "pending") {
      fetchPendingUsers();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      setError("Failed to fetch users");
      message.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingUsers = async () => {
    try {
      const res = await axios.get("/admin/pending_users");
      setPendingUsers(res.data);
    } catch (err) {
      setError("Failed to fetch pending users");
      message.error("Failed to fetch pending users");
    }
  };

  const handleApproveUser = async (userId, role) => {
    try {
      await axios.put(`/admin/approve_user/${userId}`, { role });
      setPendingUsers(pendingUsers.filter(u => u.id !== userId));
      fetchUsers();
      message.success("User approved successfully");
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to approve user");
      message.error("Failed to approve user");
    }
  };

  const handleRejectUser = async (userId) => {
    confirmAlert({
      title: 'Confirm Rejection',
      message: 'Are you sure you want to reject this user?',
      buttons: [
        {
          label: 'Yes',
          onClick: async () => {
            try {
              await axios.put(`/admin/reject_user/${userId}`);
              setPendingUsers(pendingUsers.filter(u => u.id !== userId));
              message.success("User rejected successfully");
            } catch (err) {
              setError("Failed to reject user");
              message.error("Failed to reject user");
            }
          }
        },
        {
          label: 'No',
          onClick: () => {}
        }
      ]
    });
  };

  const handleSubmit = async (values) => {
    try {
      await axios.post("/admin/user", values);
      form.resetFields();
      setIsModalVisible(false);
      fetchUsers();
      message.success("User created successfully");
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to create user");
      message.error("Failed to create user");
    }
  };

  const handleDeleteUser = (userId) => {
    confirmAlert({
      title: 'Confirm Deletion',
      message: 'Are you sure you want to delete this user?',
      buttons: [
        {
          label: 'Yes',
          onClick: async () => {
            try {
              await axios.delete(`/admin/user/${userId}`);
              setUsers(users.filter(u => u.id !== userId));
              message.success("User deleted successfully");
            } catch (err) {
              setError("Failed to delete user");
              message.error("Failed to delete user");
            }
          }
        },
        {
          label: 'No',
          onClick: () => {}
        }
      ]
    });
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin": return "red";
      case "reviewer": return "blue";
      case "dictionaryValidator": return "purple";
      default: return "green";
    }
  };

  const userColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <UserOutlined />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (text) => (
        <Space>
          <MailOutlined />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: 'Organization',
      dataIndex: 'organization',
      key: 'organization',
      render: (text) => (
        <Space>
          <TeamOutlined />
          <span>{text || 'N/A'}</span>
        </Space>
      )
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={getRoleColor(role)} style={{ textTransform: 'capitalize' }}>
          <SafetyCertificateOutlined /> {role}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button 
          type="link" 
          danger 
          icon={<DeleteOutlined />} 
          onClick={() => handleDeleteUser(record.id)}
        >
          Delete
        </Button>
      )
    }
  ];

  const pendingUserColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => (
        <Space>
          <UserOutlined />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (text) => (
        <Space>
          <MailOutlined />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: 'Organization',
      dataIndex: 'organization',
      key: 'organization',
      render: (text) => (
        <Space>
          <TeamOutlined />
          <span>{text || 'N/A'}</span>
        </Space>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Select
            placeholder="Select role"
            style={{ width: 200 }}
            onChange={(value) => handleApproveUser(record.id, value)}
          >
            <Option value="annotator">Annotator</Option>
            <Option value="reviewer">Reviewer</Option>
            <Option value="admin">Admin</Option>
            <Option value="dictionaryValidator">Dictionary Validator</Option>
          </Select>
          <Button 
            danger 
            icon={<CloseOutlined />} 
            onClick={() => handleRejectUser(record.id)}
          >
            Reject
          </Button>
        </Space>
      )
    }
  ];

  if (loading) return (
    <div>
      <Navbar />
      <div style={{ padding: '24px', minHeight: '100vh' }}>
        <div>Loading users...</div>
      </div>
    </div>
  );

  return (
    <div>
      <Navbar />
      <div style={{ padding: '24px', minHeight: '100vh' }}>
        <Card 
          title={
            <Space>
              <UserOutlined />
              <span>User Management</span>
            </Space>
          } 
          extra={
            <Button 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={() => setIsModalVisible(true)}
            >
              Add New User
            </Button>
          }
          style={{ width: '100%' }}
        >
          <Tabs 
            defaultActiveKey="approved" 
            onChange={setActiveTab}
            type="card"
          >
            <TabPane 
              tab={
                <span>
                  <CheckOutlined />
                  Approved Users ({users.length})
                </span>
              } 
              key="approved"
            >
              <Table 
                columns={userColumns} 
                dataSource={users} 
                rowKey="id"
                scroll={{ x: 800 }}
                pagination={{ pageSize: 10 }}
              />
            </TabPane>
            <TabPane 
              tab={
                <span>
                  <SafetyCertificateOutlined />
                  Pending Approvals ({pendingUsers.length})
                </span>
              } 
              key="pending"
            >
              <Table 
                columns={pendingUserColumns} 
                dataSource={pendingUsers} 
                rowKey="id"
                scroll={{ x: 800 }}
                pagination={{ pageSize: 10 }}
              />
            </TabPane>
          </Tabs>
        </Card>

        <Modal
          title="Create New User"
          visible={isModalVisible}
          onCancel={() => {
            setIsModalVisible(false);
            form.resetFields();
          }}
          footer={null}
          width={600}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            <Form.Item
              label="Name"
              name="name"
              rules={[{ required: true, message: 'Please input the name!' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="Name" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Please input the email!' },
                { type: 'email', message: 'Please enter a valid email!' }
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="Email" />
            </Form.Item>

            <Form.Item
              label="Organization"
              name="organization"
              rules={[{ required: true, message: 'Please input the organization!' }]}
            >
              <Input prefix={<TeamOutlined />} placeholder="Organization" />
            </Form.Item>

            <Form.Item
              label="Role"
              name="role"
              rules={[{ required: true, message: 'Please select a role!' }]}
            >
              <Select placeholder="Select a role">
                <Option value="annotator">Annotator</Option>
                <Option value="reviewer">Reviewer</Option>
                <Option value="admin">Admin</Option>
                <Option value="dictionaryValidator">Dictionary Validator</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: 'Please input the password!' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Password" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                Create User
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </div>
  );
};

export default UsersPage;