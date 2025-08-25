// src/pages/OrderHistoryPage/OrderHistoryPage.jsx
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Card, Typography, List, Divider, Row, Col, Image, Button, Spin, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query'; // Import useQuery
import * as OrderService from '../../services/OrderService'; // Import OrderService của bạn

const { Title, Text } = Typography;

const OrderHistoryPage = () => {
    // Chúng ta vẫn có thể giữ orderHistory từ Redux để hiển thị ngay lập tức
    // các đơn hàng vừa đặt trong phiên hiện tại, nhưng ưu tiên fetch từ API.
    const user = useSelector((state) => state.user);
    const navigate = useNavigate();

    const getAuthToken = () => {
        return user?.access_token;
    };
    
    // Sử dụng useQuery để fetch lịch sử đơn hàng từ Backend
    const { data: orders, isLoading, isError, error } = useQuery({
        queryKey: ['myOrders', user?.id], // Query key phụ thuộc vào userId
        queryFn: async () => {
            if (!user?.id || !user?.access_token) {
                // message.error('Bạn cần đăng nhập để xem lịch sử đơn hàng.');
                // throw new Error('User not logged in or token missing'); // Không throw để không gây lỗi query
                return []; // Trả về mảng rỗng nếu không có token
            }
            const res = await OrderService.getAllOrdersForUser(user.id, getAuthToken());
            return res.data; // Giả sử API trả về { status: 'OK', data: [...] }
        },
        enabled: !!user?.id && !!user?.access_token, // Chỉ fetch khi có userId và token
        // Keep previous data when fetching new data
        // For example, if you navigate to other page and come back, it will show previous data
        // while fetching new data in background
        staleTime: Infinity, // Đơn hàng không thường xuyên thay đổi, có thể set staleTime cao
        // refetchOnWindowFocus: false, // Tắt refetch khi focus lại cửa sổ
    });

    useEffect(() => {
        if (!user?.id) {
            message.info('Vui lòng đăng nhập để xem lịch sử đơn hàng.');
            // navigate('/sign-in'); // Điều hướng nếu chưa đăng nhập
        }
        if (isError) {
            message.error(error.response?.data?.message || 'Lỗi khi tải lịch sử đơn hàng.');
        }
    }, [user, isError, error, navigate]);

    // Đảm bảo data là một mảng
    const currentOrderHistory = orders || [];

    // Sắp xếp các đơn hàng để đơn mới nhất ở trên cùng
    const sortedOrderHistory = [...currentOrderHistory].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return (
        <div style={{ background: '#f5f5fa', width: '100%', minHeight: '100vh', padding: '20px 0' }}>
            <div style={{ width: '1270px', margin: '0 auto' }}>
                <Title level={2}>Lịch sử Đặt hàng của bạn</Title>
                <Divider />

                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>
                        <Spin size="large" tip="Đang tải lịch sử đơn hàng..." />
                    </div>
                ) : !user?.id ? (
                    <Card style={{ textAlign: 'center', padding: '50px', borderRadius: 5 }}>
                        <Text>Vui lòng đăng nhập để xem lịch sử đơn hàng của bạn.</Text>
                        <br />
                        <Button type="primary" onClick={() => navigate('/sign-in')} style={{ marginTop: 20 }}>
                            Đăng nhập
                        </Button>
                    </Card>
                ) : sortedOrderHistory.length === 0 ? (
                    <Card style={{ textAlign: 'center', padding: '50px', borderRadius: 5 }}>
                        <Text>Bạn chưa có đơn hàng nào.</Text>
                        <br />
                        <Button type="primary" onClick={() => navigate('/')} style={{ marginTop: 20 }}>
                            Tiếp tục mua sắm
                        </Button>
                    </Card>
                ) : (
                    <List
                        grid={{ gutter: 16, xs: 1, sm: 1, md: 2, lg: 2, xl: 3, xxl: 3 }}
                        dataSource={sortedOrderHistory}
                        renderItem={(orderItem) => (
                            <List.Item>
                                <Card
                                    // Thay orderId bằng _id từ Backend
                                    title={<Text strong>Đơn hàng #{orderItem._id ? orderItem._id.slice(-6).toUpperCase() : 'N/A'}</Text>}
                                    style={{ width: '100%', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.09)' }}
                                    // orderDate sẽ là createdAt từ Backend
                                    extra={<Text type="secondary">{new Date(orderItem.createdAt).toLocaleString('vi-VN')}</Text>}
                                >
                                    <Title level={5}>Thông tin giao hàng:</Title>
                                    <Text>
                                        <Text strong>Tên người nhận:</Text> {orderItem.shippingAddress?.fullName || 'N/A'}
                                    </Text><br />
                                    <Text>
                                        <Text strong>Số điện thoại:</Text> {orderItem.shippingAddress?.phone || 'N/A'}
                                    </Text><br />
                                    <Text>
                                        <Text strong>Địa chỉ:</Text> {orderItem.shippingAddress?.address || 'N/A'}, {orderItem.shippingAddress?.city || 'N/A'}
                                    </Text>
                                    <Divider />
                                    <Title level={5}>Sản phẩm:</Title>
                                    {orderItem.orderItems.map((product) => ( // orderItem.products -> orderItem.orderItems
                                        <Row key={product.product} align="middle" style={{ marginBottom: 10 }}>
                                            <Col span={6}>
                                                <Image src={product.image} width={50} height={50} style={{ objectFit: 'cover' }} />
                                            </Col>
                                            <Col span={12}>
                                                <Text>{product.name}</Text><br />
                                                <Text type="secondary">{product.amount} x {(product.price || 0).toLocaleString('vi-VN')}₫</Text>
                                            </Col>
                                            <Col span={6} style={{ textAlign: 'right' }}>
                                                <Text strong>{((product.amount || 0) * (product.price || 0)).toLocaleString('vi-VN')}₫</Text>
                                            </Col>
                                        </Row>
                                    ))}
                                    <Divider />
                                    <Row justify="end" style={{ marginBottom: 5 }}>
                                        <Col><Text>Tạm tính:</Text></Col>
                                        {/* subTotal -> itemsPrice */}
                                        <Col offset={1}><Text>{(orderItem.itemsPrice || 0).toLocaleString('vi-VN')}₫</Text></Col>
                                    </Row>
                                    <Row justify="end" style={{ marginBottom: 5 }}>
                                        <Col><Text>Thuế:</Text></Col>
                                        {/* Thêm thuế */}
                                        <Col offset={1}><Text>{(orderItem.taxPrice || 0).toLocaleString('vi-VN')}₫</Text></Col>
                                    </Row>
                                    <Row justify="end" style={{ marginBottom: 5 }}>
                                        <Col><Text>Phí giao hàng:</Text></Col>
                                        <Col offset={1}><Text>{orderItem.shippingPrice === 0 ? 'Miễn phí' : `${(orderItem.shippingPrice || 0).toLocaleString('vi-VN')}₫`}</Text></Col>
                                    </Row>
                                    <Row justify="end" style={{ marginTop: 10 }}>
                                        <Col><Title level={4} type="danger">Tổng cộng:</Title></Col>
                                        {/* total -> totalPrice */}
                                        <Col offset={1}><Title level={4} type="danger">{(orderItem.totalPrice || 0).toLocaleString('vi-VN')}₫</Title></Col>
                                    </Row>
                                </Card>
                            </List.Item>
                        )}
                    />
                )}
            </div>
        </div>
    );
};

export default OrderHistoryPage;