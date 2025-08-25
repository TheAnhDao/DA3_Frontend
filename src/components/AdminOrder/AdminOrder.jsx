// src/pages/AdminOrder/AdminOrder.jsx
import React, { useEffect, useState, useRef } from 'react';
import { WrapperHeader } from './style'; // Giả sử bạn có file style riêng cho AdminOrder
import { DeleteOutlined, EditOutlined, SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space, Select, Typography, Tag, Divider, Col, Row, Image, Spin, List } from 'antd';
import TableComponent from '../../components/TableComponent/TableComponent'; // Đảm bảo đường dẫn đúng
import InputComponent from '../../components/InputComponent/InputComponent'; // Đảm bảo đường dẫn đúng
import ModalComponent from '../../components/ModalComponent/ModalComponent'; // Đảm bảo đường dẫn đúng
import * as OrderService from '../../services/OrderService'; // Import OrderService
import { useMutationHooks } from '../../hooks/useMutationHook';
import { success, error } from '../../components/Message/MessageComponent';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { convertPrice } from '../../utils'; // Hàm để định dạng giá tiền (nếu có)

const { Text, Title } = Typography;
const { Option } = Select;

const AdminOrder = () => {
    const [rowSelected, setRowSelected] = useState('');
    const [isOpenDrawer, setIsOpenDrawer] = useState(false);
    const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
    const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [searchedColumn, setSearchedColumn] = useState('');
    const searchInput = useRef(null);
    const user = useSelector((state) => state?.user);

    const [stateOrderDetails, setStateOrderDetails] = useState({
        userName: '',
        phone: '',
        address: '',
        city: '',
        paymentMethod: '',
        isPaid: false,
        paidAt: '',
        totalPrice: 0,
        shippingPrice: 0,
        taxPrice: 0,
        orderItems: [],
        isDelivered: false,
        deliveredAt: '',
    });

    const getAuthToken = () => user?.access_token;

    const mutationUpdate = useMutationHooks(
        (dataUpdate) => {
            const { id, token, ...rests } = dataUpdate;
            const res = OrderService.updateOrder(id, token, { ...rests }); // Cần tạo hàm updateOrder trong OrderService
            return res;
        }
    );

    const mutationDelete = useMutationHooks(
        (data) => {
            const { id, token } = data;
            const res = OrderService.deleteOrder(id, token); // Cần tạo hàm deleteOrder trong OrderService
            return res;
        }
    );

    const mutationDeleteMany = useMutationHooks(
        (data) => {
            const { token, ...ids } = data;
            const res = OrderService.deleteManyOrder(ids, token); // Cần tạo hàm deleteManyOrder
            return res;
        }
    );

    const mutationUpdatePayment = useMutationHooks(
        (data) => {
            const { id, token, ...rests } = data;
            return OrderService.updateOrderPayment(id, token, { ...rests });
        }
    );

    // Fetch tất cả đơn hàng cho admin
    const getAllOrders = async () => {
        const res = await OrderService.getAllOrders(getAuthToken()); // Cần hàm getAllOrders trong OrderService
        return res.data;
    };

    const { data: dataUpdate, isSuccess: isSuccessUpdate, isError: isErrorUpdate } = mutationUpdate;
    const { data: dataDeleted, isSuccess: isSuccessDelete, isError: isErrorDelete } = mutationDelete;
    const { data: dataDeletedMany, isSuccess: isSuccessDeleteMany, isError: isErrorDeleteMany } = mutationDeleteMany;
    const { data: dataUpdatePayment, isSuccess: isSuccessUpdatePayment, isError: isErrorUpdatePayment,} = mutationUpdatePayment;

    const { data: orders, isLoading: isLoadingOrders, refetch } = useQuery({
        queryKey: ['orders'],
        queryFn: getAllOrders,
        enabled: !!user?.access_token && user?.isAdmin, // Chỉ fetch nếu là admin
    });

    useEffect(() => {
        if (isSuccessUpdatePayment && dataUpdatePayment?.status === 'OK') {
            success('Cập nhật trạng thái thanh toán thành công!');
            refetch(); // Tải lại dữ liệu
        } else if (isErrorUpdatePayment) {
            error('Cập nhật trạng thái thanh toán thất bại!');
        }
    }, [isSuccessUpdatePayment, isErrorUpdatePayment, dataUpdatePayment, refetch]);

    // Cập nhật trạng thái sau khi mutation thành công/thất bại
    useEffect(() => {
        if (isSuccessUpdate && dataUpdate?.status === 'OK') {
            success('Cập nhật đơn hàng thành công!');
            setIsOpenDrawer(false); // Đóng drawer sau khi cập nhật
            refetch(); // Refetch lại danh sách đơn hàng
        } else if (isErrorUpdate) {
            error('Cập nhật đơn hàng thất bại!');
        }
    }, [isSuccessUpdate, isErrorUpdate, dataUpdate, refetch]);

    useEffect(() => {
        if (isSuccessDelete && dataDeleted?.status === 'OK') {
            success('Xóa đơn hàng thành công!');
            setIsModalOpenDelete(false);
            refetch();
        } else if (isErrorDelete) {
            error('Xóa đơn hàng thất bại!');
        }
    }, [isSuccessDelete, isErrorDelete, dataDeleted, refetch]);

    useEffect(() => {
        if (isSuccessDeleteMany && dataDeletedMany?.status === 'OK') {
            success('Xóa các đơn hàng đã chọn thành công!');
            refetch();
        } else if (isErrorDeleteMany) {
            error('Xóa các đơn hàng đã chọn thất bại!');
        }
    }, [isSuccessDeleteMany, isErrorDeleteMany, dataDeletedMany, refetch]);

    // Fetch chi tiết đơn hàng khi rowSelected thay đổi
    const fetchGetDetailsOrder = async (id) => {
        setIsLoadingUpdate(true);
        try {
            const res = await OrderService.getDetailsOrder(id, getAuthToken()); // Cần hàm getDetailsOrder
            if (res?.data) {
                setStateOrderDetails({
                    userName: res.data.shippingAddress?.fullName || '',
                    phone: res.data.shippingAddress?.phone || '',
                    address: res.data.shippingAddress?.address || '',
                    city: res.data.shippingAddress?.city || '',
                    paymentMethod: res.data.paymentMethod || '',
                    isPaid: res.data.isPaid || false,
                    paidAt: res.data.paidAt || '',
                    totalPrice: res.data.totalPrice || 0,
                    shippingPrice: res.data.shippingPrice || 0,
                    taxPrice: res.data.taxPrice || 0,
                    orderItems: res.data.orderItems || [],
                    isDelivered: res.data.isDelivered || false,
                    deliveredAt: res.data.deliveredAt || '',
                });
            } else {
                error('Không tìm thấy đơn hàng!');
            }
        } catch (err) {
            console.error(err);
            error('Lỗi khi lấy chi tiết đơn hàng!');
        } finally {
            setIsLoadingUpdate(false);
        }
    };

    useEffect(() => {
        if (rowSelected) {
            fetchGetDetailsOrder(rowSelected);
            setIsOpenDrawer(true);
        }
    }, [rowSelected]);


    // Xử lý đóng Drawer chi tiết đơn hàng
    const handleCloseDrawer = () => {
        setIsOpenDrawer(false);
        setRowSelected(''); // Reset rowSelected khi đóng drawer
    };

    // Xử lý xóa đơn hàng
    const handleDeleteOrder = () => {
        mutationDelete.mutate({ id: rowSelected, token: user?.access_token });
    };

    // Xử lý xóa nhiều đơn hàng
    const handleDeleteManyOrders = (ids) => {
        mutationDeleteMany.mutate({ ids: ids, token: user?.access_token }, {
            onSettled: () => {
                refetch();
            }
        });
    };

    // Hàm xử lý tìm kiếm
    const handleSearch = (selectedKeys, confirm, dataIndex) => {
        confirm();
        setSearchText(selectedKeys[0]);
        setSearchedColumn(dataIndex);
    };

    // Hàm xử lý reset tìm kiếm
    const handleReset = (clearFilters) => {
        clearFilters();
        setSearchText('');
    };

    // Hàm trả về props cho cột tìm kiếm (tương tự AdminProduct)
    const getColumnSearchProps = (dataIndex) => ({
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters, close }) => (
            <div style={{ padding: '8px' }} onKeyDown={(e) => e.stopPropagation()}>
                <InputComponent
                    ref={searchInput}
                    placeholder={`Tìm kiếm ${dataIndex}`}
                    value={selectedKeys[0]}
                    onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                    onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
                    style={{ marginBottom: '8px', display: 'block' }}
                />
                <Space>
                    <Button
                        type="primary"
                        onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
                        size="small"
                        style={{ width: '90px' }}
                    >
                        Tìm kiếm
                    </Button>
                    <Button
                        onClick={() => clearFilters ? handleReset(clearFilters) : setSearchText('')}
                        size="small"
                        style={{ width: '90px' }}
                    >
                        Đặt lại
                    </Button>
                    <Button
                        type='link'
                        onClick={() => { close() }}
                        size="small"
                    >
                        Đóng
                    </Button>
                </Space>
            </div>
        ),
        filterIcon: (filtered) => (
            <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />
        ),
        onFilter: (value, record) =>
            record[dataIndex].toString().toLowerCase().includes(value.toLowerCase()),
        onFilterDropdownOpenChange: (visible) => {
            if (visible) {
                setTimeout(() => searchInput.current?.select(), 100);
            }
        },
    });

    // Hàm xử lý cập nhật trạng thái thanh toán
    const handleUpdatePaymentStatus = (orderId, newStatus) => {
        mutationUpdatePayment.mutate({
            id: orderId,
            token: user?.access_token,
            isPaid: newStatus,
        });
    };

    // Định nghĩa các cột cho bảng đơn hàng
    const columns = [
        {
            title: 'Mã đơn hàng',
            dataIndex: '_id',
            ...getColumnSearchProps('_id'),
            render: (text) => <Text copyable>{text.slice(-8).toUpperCase()}</Text>, // Hiển thị 8 ký tự cuối
        },
        {
            title: 'Tên người nhận',
            dataIndex: 'userName', // Cần ánh xạ từ shippingAddress.fullName
            ...getColumnSearchProps('userName'),
        },
        {
            title: 'Điện thoại',
            dataIndex: 'phone', // Cần ánh xạ từ shippingAddress.phone
            ...getColumnSearchProps('phone'),
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'address', // Cần ánh xạ từ shippingAddress.address + city
            ...getColumnSearchProps('address'),
            render: (text, record) => `${record.shippingAddress.address}, ${record.shippingAddress.city}`
        },
        {
            title: 'Phương thức TT',
            dataIndex: 'paymentMethod',
            filters: [
                { text: 'Thanh toán khi nhận hàng', value: 'COD' },
                { text: 'Chuyển khoản ngân hàng', value: 'BANK' },
            ],
            onFilter: (value, record) => record.paymentMethod === value,
        },
        {
            title: 'Đã thanh toán',
            dataIndex: 'isPaid',
            render: (text) => text ? <Tag color="green">Đã TT</Tag> : <Tag color="red">Chưa TT</Tag>,
            filters: [
                { text: 'Đã thanh toán', value: true },
                { text: 'Chưa thanh toán', value: false },
            ],
            onFilter: (value, record) => record.isPaid === value,
        },
        {
            title: 'Đã giao hàng',
            dataIndex: 'isDelivered',
            render: (text) => text ? <Tag color="green">Đã giao</Tag> : <Tag color="red">Chưa giao</Tag>,
            filters: [
                { text: 'Đã giao', value: true },
                { text: 'Chưa giao', value: false },
            ],
            onFilter: (value, record) => record.isDelivered === value,
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'totalPrice',
            render: (text) => convertPrice(text), // Sử dụng hàm convertPrice
            sorter: (a, b) => a.totalPrice - b.totalPrice,
        },
        {
            title: 'Ngày đặt',
            dataIndex: 'createdAt',
            render: (text) => new Date(text).toLocaleString('vi-VN'),
            sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        },
        {
            title: 'Hành động',
            dataIndex: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        type="primary"
                        icon={<EyeOutlined />}
                        onClick={() => setRowSelected(record._id)} // Mở drawer chi tiết
                    />
                    <Button
                        type="danger"
                        icon={<DeleteOutlined />}
                        onClick={() => {
                            setRowSelected(record._id);
                            setIsModalOpenDelete(true);
                        }}
                    />
                </Space>
            ),
        },
    ];

    // Chuyển đổi dữ liệu đơn hàng từ API để phù hợp với TableComponent
    const dataTable = orders ? orders.map((order) => {
        return {
            ...order,
            key: order._id,
            userName: order.shippingAddress?.fullName, // Ánh xạ tên người nhận
            phone: order.shippingAddress?.phone, // Ánh xạ số điện thoại
            address: order.shippingAddress?.address, // Sẽ được xử lý trong render của cột
        };
    }) : [];

    // Xử lý cập nhật trạng thái đơn hàng (ví dụ: đánh dấu đã giao)
    const handleUpdateOrderStatus = (orderId, newStatus) => {
        // Cần truyền token và dữ liệu cần cập nhật
        mutationUpdate.mutate({
            id: orderId,
            token: user?.access_token,
            isDelivered: newStatus // Hoặc bất kỳ trường trạng thái nào bạn muốn cập nhật
        });
    };

    return (
        <div>
            <WrapperHeader>Quản lý đơn hàng</WrapperHeader>
            <div style={{ marginTop: '20px' }}>
                {isLoadingOrders ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>
                        <Spin size="large" tip="Đang tải danh sách đơn hàng..." />
                    </div>
                ) : (
                    <TableComponent
                        handleDeleteMany={handleDeleteManyOrders} 
                        columns={columns}
                        data={dataTable}
                        onRow={(record, rowIndex) => {
                            return {
                                onClick: (event) => {
                                    setRowSelected(record._id);
                                },
                            };
                        }}
                    />
                )}
            </div>

           
            <ModalComponent
                title="Xóa đơn hàng"
                open={isModalOpenDelete}
                onCancel={() => setIsModalOpenDelete(false)}
                onOk={handleDeleteOrder}
            >
                <div>Bạn có chắc muốn xóa đơn hàng này không?</div>
            </ModalComponent>

            <ModalComponent
                title="Chi tiết đơn hàng"
                open={isOpenDrawer}
                onCancel={handleCloseDrawer}
                footer={null}
                width={800}
                confirmLoading={isLoadingUpdate}
            >
                {isLoadingUpdate ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>
                        <Spin size="large" tip="Đang tải chi tiết đơn hàng..." />
                    </div>
                ) : (
                    <Form
                        name="order-details"
                        labelCol={{ span: 6 }}
                        wrapperCol={{ span: 18 }}
                        autoComplete="on"
                        initialValues={stateOrderDetails} // Điền dữ liệu vào form
                    >
                        <Title level={4}>Thông tin giao hàng</Title>
                        <Form.Item label="Người nhận">
                            <Text>{stateOrderDetails.userName}</Text>
                        </Form.Item>
                        <Form.Item label="Điện thoại">
                            <Text>{stateOrderDetails.phone}</Text>
                        </Form.Item>
                        <Form.Item label="Địa chỉ">
                            <Text>{stateOrderDetails.address}, {stateOrderDetails.city}</Text>
                        </Form.Item>
                        <Form.Item label="Phương thức TT">
                            <Text>{stateOrderDetails.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản ngân hàng'}</Text>
                        </Form.Item>
                        <Form.Item label="Trạng thái TT">
                            <Text>{stateOrderDetails.isPaid ? <Tag color="green">Đã thanh toán</Tag> : <Tag color="red">Chưa thanh toán</Tag>}</Text>
                            {stateOrderDetails.isPaid && <Text type="secondary"> (vào {new Date(stateOrderDetails.paidAt).toLocaleString('vi-VN')})</Text>}
                        </Form.Item>
                        <Form.Item label="Trạng thái giao hàng">
                            <Text>{stateOrderDetails.isDelivered ? <Tag color="green">Đã giao hàng</Tag> : <Tag color="red">Chưa giao hàng</Tag>}</Text>
                            {stateOrderDetails.isDelivered && <Text type="secondary"> (vào {new Date(stateOrderDetails.deliveredAt).toLocaleString('vi-VN')})</Text>}
                        </Form.Item>

                        <Divider orientation="left">Sản phẩm trong đơn hàng</Divider>
                        <List
                            itemLayout="horizontal"
                            dataSource={stateOrderDetails.orderItems}
                            renderItem={item => (
                                <List.Item>
                                    <List.Item.Meta
                                        avatar={<Image src={item.image} width={50} height={50} style={{ objectFit: 'cover' }} />}
                                        title={<Text>{item.name}</Text>}
                                        description={
                                            <>
                                                <Text type="secondary">Số lượng: {item.amount}</Text><br />
                                                <Text type="secondary">Giá: {convertPrice(item.price)}</Text>
                                            </>
                                        }
                                    />
                                    <div style={{ textAlign: 'right' }}>
                                        <Text strong>{convertPrice(item.price * item.amount)}</Text>
                                    </div>
                                </List.Item>
                            )}
                        />

                        <Divider orientation="right">Tổng kết</Divider>
                        <Row justify="end" style={{ marginBottom: 5 }}>
                            <Col><Text>Tạm tính:</Text></Col>
                            <Col offset={1}><Text>{convertPrice(stateOrderDetails.totalPrice - stateOrderDetails.shippingPrice - stateOrderDetails.taxPrice)}</Text></Col>
                        </Row>
                        <Row justify="end" style={{ marginBottom: 5 }}>
                            <Col><Text>Thuế:</Text></Col>
                            <Col offset={1}><Text>{convertPrice(stateOrderDetails.taxPrice)}</Text></Col>
                        </Row>
                        <Row justify="end" style={{ marginBottom: 5 }}>
                            <Col><Text>Phí giao hàng:</Text></Col>
                            <Col offset={1}><Text>{stateOrderDetails.shippingPrice === 0 ? 'Miễn phí' : convertPrice(stateOrderDetails.shippingPrice)}</Text></Col>
                        </Row>
                        <Row justify="end" style={{ marginTop: 10 }}>
                            <Col><Title level={4} type="danger">Tổng cộng:</Title></Col>
                            <Col offset={1}><Title level={4} type="danger">{convertPrice(stateOrderDetails.totalPrice)}</Title></Col>
                        </Row>

                        <Divider />
                        <Title level={4}>Cập nhật trạng thái</Title>
                        <Form.Item label="Đánh dấu đã giao hàng">
                            <Button
                                type="primary"
                                onClick={() => handleUpdateOrderStatus(rowSelected, true)}
                                disabled={stateOrderDetails.isDelivered}
                            >
                                Đã giao hàng
                            </Button>
                        </Form.Item>
                        <Form.Item label="Đánh dấu đã thanh toán">
                            <Button
                                type={stateOrderDetails.isPaid ? 'default' : 'primary'} // Thay đổi màu sắc nút
                                onClick={() => handleUpdatePaymentStatus(rowSelected, !stateOrderDetails.isPaid)} // Đảo ngược trạng thái
                                // disabled={stateOrderDetails.isPaid}
                            >
                                {stateOrderDetails.isPaid ? 'Đánh dấu chưa thanh toán' : 'Đánh dấu đã thanh toán'}
                            </Button>
                        </Form.Item>
                    </Form>
                )}
            </ModalComponent>
        </div>
    );
};

export default AdminOrder;