import React, { useState, useRef } from 'react';
import { WrapperHeader } from './style';
import { UserAddOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Modal, Form, message, Space } from 'antd';
import TableComponent from '../../components/TableComponent/TableComponent';
import InputComponent from '../../components/InputComponent/InputComponent';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as UserService from '../../services/UserService';
import { useSelector } from 'react-redux';

const AdminUser = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const queryClient = useQueryClient();
  const user = useSelector((state) => state.user);
  const [searchText, setSearchText] = useState('')
  const [searchedColumn, setSearchedColumn] = useState('')
  const searchInput = useRef(null);

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await UserService.getAllUsers(user?.access_token);
      return res?.data;
    },
  });

  const createUserMutation = useMutation({
    mutationFn: (newUser) => UserService.signupUser(newUser),
    onSuccess: () => {
      message.success('Thêm người dùng thành công');
      queryClient.invalidateQueries(['users']);
      setIsModalOpen(false);
      form.resetFields();
    },
    onError: (error) => {
      console.error('Lỗi khi thêm người dùng:', error);
      message.error('Thêm người dùng thất bại: ' + error.message);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, ...data }) => UserService.updateUser(id, data, user?.access_token),
    onSuccess: () => {
      message.success('Cập nhật người dùng thành công');
      queryClient.invalidateQueries(['users']);
      setIsEditModalOpen(false);
      editForm.resetFields();
      setSelectedUser(null);
    },
    onError: (error) => {
      console.error('Lỗi khi cập nhật người dùng:', error);
      message.error('Cập nhật người dùng thất bại: ' + error.message);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: ({ id }) => UserService.deleteUser(id, user?.access_token),
    onSuccess: () => {
      message.success('Xóa người dùng thành công');
      queryClient.invalidateQueries(['users']);
    },
    onError: () => {
      message.error('Xóa người dùng thất bại');
    },
  });

  const handleAddUser = (values) => {
    console.log('Dữ liệu gửi đi:', values);
    createUserMutation.mutate(values);
  };

  const handleEditUser = (record) => {
    setSelectedUser(record);
    editForm.setFieldsValue({
      name: record.name,
      email: record.email,
      phone: record.phone,
      address: record.address,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = (values) => {
    updateUserMutation.mutate({ id: selectedUser._id, ...values });
  };

  const handleDeleteUser = (id) => {
    deleteUserMutation.mutate({ id });
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  const handleEditCancel = () => {
    setIsEditModalOpen(false);
    editForm.resetFields();
    setSelectedUser(null);
  };
  //không hiển thị thông tin của admin trong bảng
  const filteredUsers = (users || []).filter((user) => user.role !== 'admin' && !user.isAdmin);

  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    setSearchText(selectedKeys[0]);
    setSearchedColumn(dataIndex);
  };
  const handleReset = (clearFilters) => {
    clearFilters();
    setSearchText('');
  };

  const getColumnSearchProps = (dataIndex) => ({
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters, close }) => (
            <div style={{ padding: '8px'}} onKeyDown = {(e) => e.stopPropagation()}>
                <InputComponent
                    ref={searchInput}
                    placeholder= { `Search ${dataIndex}`}
                    value={selectedKeys[0]}
                    onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                    onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
                    style={{ marginBottom: '8px', display: 'block'}}
                />
                <Space>
                    <Button
                        type="primary"
                        onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
                        size="small"
                        style={{ width: '90px'}}
                    >
                        Search
                    </Button>
                    <Button
                        onClick={() => clearFilters ? handleReset(clearFilters) : setSearchText('')}
                        size="small"
                        style={{ width: '90px'}}
                    >
                        Reset
                    </Button>
                    <Button
                        type='link'
                        onClick={() => {close()}}
                        size="small"        
                    >
                        close
                    </Button>
                </Space>
            </div>
        ),
        filterIcon: (filtered) => (
            <SearchOutlined style={{color: filtered ? '#1890ff' : undefined}}/>
        ),
        onFilter: (value, record) => 
            record[dataIndex].toString().toLowerCase().includes(value.toLowerCase()),
        onFilterDropdownOpenChange: (visible) => {
            if(visible) {
                setTimeout(() => searchInput.current?.select(),100);
            }
        },
    })

  const columns = [
    {
      title: 'Tên người dùng',
      dataIndex: 'name',
      sorter: (a, b) => a.name.length - b.name.length ,
      ...getColumnSearchProps('name'),
      key: 'name',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      ...getColumnSearchProps('email'),
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone',
      key: 'phone',
      ...getColumnSearchProps('phone'),
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      ...getColumnSearchProps('address'),
    },
    {
      title: 'Thời gian mở',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Lần cập nhật gần đây',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 10 }}>
          <Button type="primary" onClick={() => handleEditUser(record)}>
            <EditOutlined /> Sửa
          </Button>
          <Button type="primary" danger onClick={() => handleDeleteUser(record._id)}>
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <WrapperHeader>Quản lý người dùng</WrapperHeader>
      <div style={{ marginTop: '10px' }}>
        <Button
          style={{
            height: '150px',
            width: '150px',
            borderRadius: '6px',
            borderStyle: 'dashed',
          }}
          onClick={() => setIsModalOpen(true)}
        >
          <UserAddOutlined style={{ fontSize: '30px' }} />
          Thêm
        </Button>
      </div>
      <div style={{ marginTop: '15px' }}>
        <TableComponent columns={columns} data={filteredUsers} loading={isLoading} rowKey="_id" />
      </div>
      <Modal title="Thêm người dùng" open={isModalOpen} onCancel={handleCancel} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleAddUser}>
          <Form.Item
            label="Tên đăng nhập"
            name="name"
            rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
          >
            <InputComponent placeholder="Tên đăng nhập" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, message: 'Vui lòng nhập email' }]}
          >
            <InputComponent placeholder="Nhập email" />
          </Form.Item>
          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
          >
            <InputComponent type="password" placeholder="Nhập mật khẩu" />
          </Form.Item>
          <Form.Item
            label="Nhập lại mật khẩu"
            name="confirmPassword"
            rules={[{ required: true, message: 'Vui lòng nhập lại mật khẩu' }]}
          >
            <InputComponent type="password" placeholder="Nhập lại mật khẩu" />
          </Form.Item>
          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
          >
            <InputComponent placeholder="Nhập số điện thoại" />
          </Form.Item>
          <Form.Item
            label="Địa chỉ"
            name="address"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
          >
            <InputComponent placeholder="Nhập địa chỉ" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              Thêm
            </Button>
          </Form.Item>
        </Form>
      </Modal>
      <Modal title="Sửa người dùng" open={isEditModalOpen} onCancel={handleEditCancel} footer={null}>
        <Form form={editForm} layout="vertical" onFinish={handleUpdateUser}>
          <Form.Item
            label="Tên đăng nhập"
            name="name"
            rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
          >
            <InputComponent placeholder="Tên đăng nhập" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, message: 'Vui lòng nhập email' }]}
          >
            <InputComponent placeholder="Nhập email" />
          </Form.Item>
          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
          >
            <InputComponent placeholder="Nhập số điện thoại" />
          </Form.Item>
          <Form.Item
            label="Địa chỉ"
            name="address"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
          >
            <InputComponent placeholder="Nhập địa chỉ" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              Lưu
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminUser;
