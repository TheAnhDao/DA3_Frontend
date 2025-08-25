import React, { useState, useEffect } from 'react';
import { Button, InputNumber, Checkbox, Image, Row, Col, message, Card, Typography, Divider, Modal, Form, Input, Radio, Space } from 'antd';
import { MinusOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import {
    increaseAmount,
    decreaseAmount,
    removeOrderProduct,
    clearSelectedProducts,
} from '../../redux/slices/OrderSlide'; 
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query'; 
import * as OrderService from '../../services/OrderService'; 

const { Title, Text } = Typography;

const OrderPage = () => {
    const order = useSelector((state) => state.order); // Giỏ hàng của người dùng
    const user = useSelector((state) => state.user); // Thông tin người dùng
    const [selectedItems, setSelectedItems] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [placedOrderDetails, setPlacedOrderDetails] = useState(null); // State mới để lưu chi tiết đơn hàng từ API
    const [paymentMethod, setPaymentMethod] = useState('cash'); // Phương thức thanh toán
    const [form] = Form.useForm(); // Sử dụng Ant Design Form

    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Lấy token từ Redux user state
    const getAuthToken = () => {
        return user?.access_token;
    };

    // --- Logic của giỏ hàng hiện tại của bạn ---
    useEffect(() => {
        if (order?.orderItems?.length > 0) {
            const allSelected = order.orderItems.every(item =>
                selectedItems.includes(item.product)
            );
            setSelectAll(allSelected);
        } else {
            setSelectAll(false);
        }
    }, [selectedItems, order]);

    const handleSelectAll = (checked) => {
        if (checked) {
            const allProductIds = order?.orderItems?.map(item => item.product) || [];
            setSelectedItems(allProductIds);
        } else {
            setSelectedItems([]);
        }
    };

    const handleIncrease = (productId) => {
        dispatch(increaseAmount({ idProduct: productId }));
    };

    const handleDecrease = (productId) => {
        dispatch(decreaseAmount({ idProduct: productId }));
    };

    const handleRemove = (productId) => {
        message.info('Sản phẩm đã được xóa khỏi giỏ hàng.');
        dispatch(removeOrderProduct({ idProduct: productId }));
        setSelectedItems(prev => prev.filter(id => id !== productId));
    };

    const handleSelectItem = (productId, checked) => {
        setSelectedItems((prev) =>
            checked ? [...prev, productId] : prev.filter((id) => id !== productId)
        );
    };

    // Lọc các sản phẩm đã chọn để tính toán và gửi lên Backend
    const itemsToCheckout = order.orderItems.filter(item => selectedItems.includes(item.product));

    const getSubTotal = () => {
        return itemsToCheckout.reduce((total, item) => {
            const price = item.price || 0;
            const amount = item.amount || 0;
            return total + price * amount;
        }, 0) || 0;
    };

    const getTaxVAT = () => {
        return getSubTotal() * 0.1; // Thuế VAT 10%
    };

    const getTax = () => {
        return getSubTotal() * 0.12; // Thuế trước bạ 12%
    };

    const getShippingFee = () => {
        return getSubTotal() > 10000000000 ? 0 : 3000000;
    };

    const getTotal = () => {
        return getSubTotal() + getTaxVAT() + getTax() + getShippingFee();
    };
    // --- Hết logic của giỏ hàng hiện tại của bạn ---

    // --- Tích hợp API tạo đơn hàng ---
    // Khởi tạo useMutation
    const createOrderMutation = useMutation({
        mutationFn: async (data) => {
            const token = getAuthToken();
            if (!token) {
                message.error('Bạn cần đăng nhập để tạo đơn hàng!');
                throw new Error('No authentication token');
            }
            const res = await OrderService.createOrder(data, token);
            return res.data;
        },
        onSuccess: (data) => {
            message.success('Đơn hàng đã được tạo thành công!');
            setPlacedOrderDetails(data.data); // Lưu thông tin đơn hàng trả về từ API vào state
            
            // Xóa các sản phẩm đã đặt khỏi giỏ hàng trong Redux
            dispatch(clearSelectedProducts(selectedItems));
            setSelectedItems([]); // Reset selected items
            setSelectAll(false); // Reset select all

            setIsModalVisible(true); // Hiển thị Modal xác nhận đơn hàng
        },
        onError: (error) => {
            console.error('Lỗi tạo đơn hàng:', error);
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi tạo đơn hàng.');
        },
    });

    // Hàm xử lý khi submit form (Đặt hàng)
    const handlePlaceOrder = () => {
        if (selectedItems.length === 0) {
            message.warning('Vui lòng chọn ít nhất một sản phẩm để đặt hàng.');
            return;
        }

        if (!user?.id || !user?.access_token) {
            message.error('Vui lòng đăng nhập để đặt hàng.');
            navigate('/login'); // Chuyển hướng đến trang đăng nhập
            return;
        }

        // Lấy thông tin từ form
        form.validateFields().then(values => {
            const orderData = {
                orderItems: itemsToCheckout.map(item => ({
                    name: item.name,
                    amount: item.amount,
                    image: item.image,
                    price: item.price,
                    product: item.product // Đảm bảo đây là ID sản phẩm từ Backend
                })),
                shippingAddress: {
                    fullName: values.fullName,
                    address: values.address,
                    city: values.city,
                    phone: values.phone,
                },
                paymentMethod, // Phương thức thanh toán đã chọn
                itemsPrice: getSubTotal(),
                shippingPrice: getShippingFee(),
                taxPrice: getTaxVAT() + getTax(), // Tổng VAT và thuế trước bạ
                totalPrice: getTotal(),
                user: user.id, // ID của người dùng từ Redux state
                isPaid: false, // Ban đầu là chưa thanh toán
                isDelivered: false, // Ban đầu là chưa giao hàng
            };
            createOrderMutation.mutate(orderData); // Kích hoạt mutation
        }).catch(info => {
            console.log('Validate Failed:', info);
            message.error('Vui lòng điền đầy đủ thông tin giao hàng.');
        });
    };

    // Thiết lập giá trị ban đầu cho form thông tin giao hàng từ user state
    useEffect(() => {
        if (user) {
            form.setFieldsValue({
                fullName: user.name,
                address: user.address,
                city: user.city,
                phone: user.phone,
            });
        }
    }, [user, form]);

    // Hàm xử lý đóng Modal
    const handleCloseModal = () => {
        setIsModalVisible(false);
        setPlacedOrderDetails(null); // Xóa chi tiết đơn hàng đã đặt
    };

    return (
        <div style={{ background: '#f5f5fa', width: '100%', minHeight: '100vh', padding: '20px 0' }}>
            <div style={{ width: '1270px', margin: '0 auto' }}>
                <h3>Giỏ hàng</h3>
                <div style={{ background: '#fff', padding: 20, borderRadius: 5 }}>
                    <Row style={{ fontWeight: 'bold', borderBottom: '1px solid #eee', paddingBottom: 10 }}>
                        <Col span={1}>
                            <Checkbox
                                checked={selectAll}
                                onChange={(e) => handleSelectAll(e.target.checked)}
                            />
                        </Col>
                        <Col span={6}>Sản phẩm</Col>
                        <Col span={4}>Đơn giá</Col>
                        <Col span={4}>Số lượng</Col>
                        <Col span={4}>Thành tiền</Col>
                        <Col span={1}></Col>
                    </Row>

                    {order?.orderItems?.length > 0 ? (
                        order.orderItems.map((item) => (
                            <Row key={item.product} align="middle" style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                                <Col span={1}>
                                    <Checkbox
                                        checked={selectedItems.includes(item.product)}
                                        onChange={(e) => handleSelectItem(item.product, e.target.checked)}
                                    />
                                </Col>
                                <Col span={6}>
                                    <Row align="middle">
                                        <Col span={8}><Image src={item.image} width={60} /></Col>
                                        <Col span={16}>{item.name}</Col>
                                    </Row>
                                </Col>
                                <Col span={4}><span>{(item.price || 0).toLocaleString('vi-VN')}₫</span></Col>
                                <Col span={4}>
                                    <Button
                                        style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                                        onClick={() => handleDecrease(item.product)}
                                        disabled={item.amount <= 1}
                                    >
                                        <MinusOutlined style={{ color: '#000', fontSize: '10px'}}/>
                                    </Button>
                                    <InputNumber
                                        value={item.amount}
                                        style={{ margin: '0 10px', width: 30 }}
                                        min={1}
                                        readOnly
                                    />
                                    <Button
                                        icon={<PlusOutlined />}
                                        size="small"
                                        onClick={() => handleIncrease(item.product)}
                                    />
                                </Col>
                                <Col span={4}><b>{((item.price || 0) * (item.amount || 0)).toLocaleString('vi-VN')}₫</b></Col>
                                <Col span={1}>
                                    <DeleteOutlined
                                        style={{ color: 'red', cursor: 'pointer'}}
                                        onClick={() => handleRemove(item.product)}
                                    />
                                </Col>
                            </Row>
                        ))
                    ) : (
                        <Row style={{ padding: 20, textAlign: 'center' }}>
                            <Col span={24}>Giỏ hàng của bạn đang trống</Col>
                        </Row>
                    )}
                </div>

                <Row gutter={[20, 20]} style={{ marginTop: 30 }}>
                    <Col span={12}>
                        <Card style={{ padding: 20, borderRadius: 5, background: '#fff' }}>
                            <Title level={4}>Thông tin giao hàng</Title>
                            <Divider style={{ margin: '10px 0' }} />
                            <Form
                                form={form}
                                layout="vertical"
                                name="shipping_info"
                            >
                                <Form.Item
                                    name="fullName"
                                    label="Họ và tên"
                                    rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                                >
                                    <Input />
                                </Form.Item>
                                <Form.Item
                                    name="phone"
                                    label="Số điện thoại"
                                    rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
                                >
                                    <Input />
                                </Form.Item>
                                <Form.Item
                                    name="address"
                                    label="Địa chỉ"
                                    rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
                                >
                                    <Input />
                                </Form.Item>
                                <Form.Item
                                    name="city"
                                    label="Thành phố"
                                    rules={[{ required: true, message: 'Vui lòng nhập thành phố!' }]}
                                >
                                    <Input />
                                </Form.Item>
                            </Form>
                            {/* Phương thức thanh toán */}
                            <Divider />
                            <Title level={4}>Phương thức thanh toán</Title>
                            <Radio.Group onChange={(e) => setPaymentMethod(e.target.value)} value={paymentMethod}>
                                <Space direction="vertical">
                                    <Radio value="cash">Thanh toán khi nhận hàng (COD)</Radio>
                                    <Radio value="paypal">PayPal</Radio>
                                    <Radio value="stripe">Stripe</Radio>
                                </Space>
                            </Radio.Group>
                        </Card>
                    </Col>
                    <Col span={12}>
                        <Card style={{ padding: 20, borderRadius: 5, background: '#fff' }}>
                            <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
                                <Text>Tạm tính:</Text>
                                <Text>{getSubTotal().toLocaleString('vi-VN')}₫</Text>
                            </div>
                            <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
                                <Text>Thuế VAT(10%):</Text>
                                <Text>{getTaxVAT().toLocaleString('vi-VN')}₫</Text>
                            </div>
                            <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
                                <Text>Thuế trước bạ(12%):</Text>
                                <Text>{getTax().toLocaleString('vi-VN')}₫</Text>
                            </div>
                            <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
                                <Text>Phí giao hàng:</Text>
                                <Text>
                                    {getShippingFee() === 0 ? 'Miễn phí' : `${getShippingFee().toLocaleString('vi-VN')}₫`}
                                </Text>
                            </div>
                            <Divider style={{ margin: '15px 0' }} />
                            <div style={{ fontWeight: 'bold', fontSize: 18, color: 'red', margin: '10px 0', display: 'flex', justifyContent: 'space-between' }}>
                                <Text strong style={{ color: 'red' }}>Tổng tiền:</Text>
                                <Text strong style={{ color: 'red' }}>{getTotal().toLocaleString('vi-VN')}₫</Text>
                            </div>
                            <Button
                                type="primary"
                                block
                                size="large"
                                onClick={handlePlaceOrder} // Gọi hàm xử lý đặt hàng
                                loading={createOrderMutation.isLoading} // Hiển thị loading khi đang gọi API
                                disabled={selectedItems.length === 0} // Vô hiệu hóa nút nếu không có sản phẩm nào được chọn
                            >
                                Mua hàng ({selectedItems.length})
                            </Button>
                        </Card>
                    </Col>
                </Row>

                <Modal
                    title={<Title level={3} style={{ textAlign: 'center' }}>Chi Tiết Đơn Hàng #{placedOrderDetails?._id || 'Đang xử lý...'}</Title>}
                    open={isModalVisible}
                    onCancel={handleCloseModal}
                    footer={[
                        <Button key="back" onClick={() => { navigate('/') }}>
                            Tiếp tục mua sắm
                        </Button>,
                        <Button key="view" onClick={() => { navigate('/order-history') }}> {/* Bạn sẽ cần một route cho lịch sử đơn hàng */}
                            Xem các đơn hàng
                        </Button>,
                    ]}
                    centered
                    width={700}
                >
                    {placedOrderDetails && (
                        <div style={{ padding: 16 }}>
                            <Text strong>Ngày đặt hàng: </Text><Text>{new Date(placedOrderDetails.createdAt).toLocaleString('vi-VN')}</Text>
                            <Divider />
                            <Title level={4}>Thông tin giao hàng:</Title>
                            <Row style={{ marginBottom: 8 }}>
                                <Col span={8}><Text strong>Tên người nhận:</Text></Col>
                                <Col span={16}><Text>{placedOrderDetails.shippingAddress.fullName}</Text></Col>
                            </Row>
                            <Row style={{ marginBottom: 8 }}>
                                <Col span={8}><Text strong>Số điện thoại:</Text></Col>
                                <Col span={16}><Text>{placedOrderDetails.shippingAddress.phone}</Text></Col>
                            </Row>
                            <Row style={{ marginBottom: 8 }}>
                                <Col span={8}><Text strong>Địa chỉ giao hàng:</Text></Col>
                                <Col span={16}><Text>{placedOrderDetails.shippingAddress.address}, {placedOrderDetails.shippingAddress.city}</Text></Col>
                            </Row>
                            <Divider />
                            <Title level={4}>Sản phẩm đã đặt:</Title>
                            {placedOrderDetails.orderItems.map((item) => (
                                <Row key={item.product} align="middle" style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <Col span={4}>
                                        <Image src={item.image} width={60} />
                                    </Col>
                                    <Col span={10}>
                                        <Text strong>{item.name}</Text>
                                    </Col>
                                    <Col span={5}>
                                        <Text>{item.amount} x {(item.price || 0).toLocaleString('vi-VN')}₫</Text>
                                    </Col>
                                    <Col span={5} style={{ textAlign: 'right' }}>
                                        <Text strong>{((item.price || 0) * (item.amount || 0)).toLocaleString('vi-VN')}₫</Text>
                                    </Col>
                                </Row>
                            ))}
                            <Divider />
                            <Row justify="end" style={{ marginBottom: 8 }}>
                                <Col span={10} style={{ textAlign: 'right' }}><Text>Tạm tính:</Text></Col>
                                <Col span={6} style={{ textAlign: 'right' }}><Text>{placedOrderDetails.itemsPrice.toLocaleString('vi-VN')}₫</Text></Col>
                            </Row>
                            {/* Backend không tách VAT và thuế trước bạ, chỉ có taxPrice */}
                            <Row justify="end" style={{ marginBottom: 8 }}>
                                <Col span={10} style={{ textAlign: 'right' }}><Text>Thuế:</Text></Col>
                                <Col span={6} style={{ textAlign: 'right' }}><Text>{placedOrderDetails.taxPrice.toLocaleString('vi-VN')}₫</Text></Col>
                            </Row>
                            <Row justify="end" style={{ marginBottom: 8 }}>
                                <Col span={10} style={{ textAlign: 'right' }}><Text>Phí giao hàng:</Text></Col>
                                <Col span={6} style={{ textAlign: 'right' }}>
                                    <Text>{placedOrderDetails.shippingPrice === 0 ? 'Miễn phí' : `${placedOrderDetails.shippingPrice.toLocaleString('vi-VN')}₫`}</Text>
                                </Col>
                            </Row>
                            <Row justify="end" style={{ marginTop: 16 }}>
                                <Col span={10} style={{ textAlign: 'right' }}><Title level={4} type="danger">Tổng tiền:</Title></Col>
                                <Col span={6} style={{ textAlign: 'right' }}><Title level={4} type="danger">{placedOrderDetails.totalPrice.toLocaleString('vi-VN')}₫</Title></Col>
                            </Row>
                        </div>
                    )}
                </Modal>
            </div>
        </div>
    );
};

export default OrderPage;



// import React, { useState, useEffect } from 'react';
// import { Button, InputNumber, Checkbox, Image, Row, Col, message, Card, Typography, Divider, Modal } from 'antd';
// import { MinusOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
// import { useSelector, useDispatch } from 'react-redux';
// import {
//     increaseAmount,
//     decreaseAmount,
//     removeOrderProduct,
//     clearSelectedProducts,
//     setLastPlacedOrder, // Import action để lưu thông tin đơn hàng
//     clearLastPlacedOrder // Import action để xóa thông tin đơn hàng
// } from '../../redux/slices/OrderSlide';
// import { useNavigate } from 'react-router-dom'

// const { Title, Text } = Typography;

// const OrderPage = () => {
//     const order = useSelector((state) => state.order);
//     const lastPlacedOrder = useSelector((state) => state.order.lastPlacedOrder); // Lấy thông tin đơn hàng vừa đặt từ Redux
//     const user = useSelector((state) => state.user); // Lấy thông tin người dùng từ Redux
//     const [selectedItems, setSelectedItems] = useState([]);
//     const [selectAll, setSelectAll] = useState(false);
//     const [isModalVisible, setIsModalVisible] = useState(false); // State để kiểm soát việc hiển thị Modal
//     const dispatch = useDispatch();
//     const navigate = useNavigate();

//     // Kiểm tra chọn tất cả
//     useEffect(() => {
//         if (order?.orderItems?.length > 0) {
//             const allSelected = order.orderItems.every(item =>
//                 selectedItems.includes(item.product)
//             );
//             setSelectAll(allSelected);
//         } else {
//             setSelectAll(false);
//         }
//     }, [selectedItems, order]);

//     // Hàm chọn/bỏ chọn tất cả
//     const handleSelectAll = (checked) => {
//         if (checked) {
//             const allProductIds = order?.orderItems?.map(item => item.product) || [];
//             setSelectedItems(allProductIds);
//         } else {
//             setSelectedItems([]);
//         }
//     };

//     // Hàm xử lý tăng số lượng
//     const handleIncrease = (productId) => {
//         dispatch(increaseAmount({ idProduct: productId }));
//     };

//     // Hàm xử lý giảm số lượng
//     const handleDecrease = (productId) => {
//         dispatch(decreaseAmount({ idProduct: productId }));
//     };

//     // Hàm xóa sản phẩm
//     const handleRemove = (productId) => {
//         message.info('Sản phẩm đã được xóa khỏi giỏ hàng.');
//         dispatch(removeOrderProduct({ idProduct: productId }));
//         setSelectedItems(prev => prev.filter(id => id !== productId));
//     };

//     const handleSelectItem = (productId, checked) => {
//         setSelectedItems((prev) =>
//             checked ? [...prev, productId] : prev.filter((id) => id !== productId)
//         );
//     };

//     // Tính tổng tiền các sản phẩm được chọn
//     const getSubTotal = () => {
//         return order?.orderItems?.reduce((total, item) => {
//             // Đảm bảo item.price và item.amount là số trước khi tính toán
//             const price = item.price || 0;
//             const amount = item.amount || 0;
//             return selectedItems.includes(item.product) ? total + price * amount : total;
//         }, 0) || 0;
//     };

//     const getTax = () => {
//         return getSubTotal() * 0.12;
//     };
//     const getTaxVAT = () => {
//         return getSubTotal() * 0.1;
//     };

//     const getShippingFee = () => {
//         return getSubTotal() > 10000000000 ? 0 : 3000000;
//     };

//     // Tính tổng thanh toán
//     const getTotal = () => {
//         return getSubTotal() + getTax() + getShippingFee();
//     };

//     // Xử lý đặt hàng
//     const handleCheckout = () => {
//         if (selectedItems.length === 0) {
//             message.warning('Vui lòng chọn ít nhất một sản phẩm');
//             return;
//         }

//         // Chuẩn bị thông tin chi tiết đơn hàng để lưu
//         const itemsToCheckout = order.orderItems.filter(item => selectedItems.includes(item.product));
//         const orderDetails = {
//             products: itemsToCheckout,
//             subTotal: getSubTotal(),
//             tax: getTax(),
//             taxVAT: getTaxVAT(),
//             shippingFee: getShippingFee(),
//             total: getTotal(),
//             orderDate: new Date().toLocaleString('vi-VN'), // Thêm ngày đặt hàng cho trang chi tiết
//             orderId: Math.random().toString(36).substring(2, 11).toUpperCase(), // ID đơn hàng đơn giản
//             // Thêm thông tin người dùng vào chi tiết đơn hàng
//             userName: user?.name || 'Chưa có',
//             userPhone: user?.phone || 'Chưa có',
//             userAddress: user?.address || 'Chưa có',
//         };

//         // Dispatch action để lưu thông tin chi tiết đơn hàng
//         dispatch(setLastPlacedOrder(orderDetails));

//         // Dispatch action để xóa các mặt hàng đã chọn khỏi Redux store
//         dispatch(clearSelectedProducts(selectedItems));

//         // Xóa trạng thái local cho các mặt hàng đã chọn
//         setSelectedItems([]);
//         setSelectAll(false);

//         message.success('Đặt hàng thành công!');
//         setIsModalVisible(true); // Hiển thị Modal xác nhận đơn hàng
//     };

//     // Hàm xử lý đóng Modal
//     const handleCloseModal = () => {
//         setIsModalVisible(false);
//         // Xóa thông tin đơn hàng cuối cùng đã đặt khi Modal đóng
//         if (typeof clearLastPlacedOrder === 'function') {
//             dispatch(clearLastPlacedOrder());
//         }
//     };

//     return (
//         <div style={{ background: '#f5f5fa', width: '100%', minHeight: '100vh', padding: '20px 0' }}>
//             <div style={{ width: '1270px', margin: '0 auto' }}>
//                 <h3>Giỏ hàng</h3>
//                 <div style={{ background: '#fff', padding: 20, borderRadius: 5 }}>
//                     <Row style={{ fontWeight: 'bold', borderBottom: '1px solid #eee', paddingBottom: 10 }}>
//                         <Col span={1}>
//                             <Checkbox
//                                 checked={selectAll}
//                                 onChange={(e) => handleSelectAll(e.target.checked)}
//                             />
//                         </Col>
//                         <Col span={6}>Sản phẩm</Col>
//                         <Col span={4}>Đơn giá</Col>
//                         <Col span={4}>Số lượng</Col>
//                         <Col span={4}>Thành tiền</Col>
//                         <Col span={1}></Col>
//                     </Row>

//                     {order?.orderItems?.length > 0 ? (
//                         order.orderItems.map((item) => (
//                             <Row key={item.product} align="middle" style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
//                                 <Col span={1}>
//                                     <Checkbox
//                                         checked={selectedItems.includes(item.product)}
//                                         onChange={(e) => handleSelectItem(item.product, e.target.checked)}
//                                     />
//                                 </Col>
//                                 <Col span={6}>
//                                     <Row align="middle">
//                                         <Col span={8}><Image src={item.image} width={60} /></Col>
//                                         <Col span={16}>{item.name}</Col>
//                                     </Row>
//                                 </Col>
//                                 {/* Sửa lỗi tại đây */}
//                                 <Col span={4}><span>{(item.price || 0).toLocaleString()}₫</span></Col>
//                                 <Col span={4}>
//                                     <Button
//                                         style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
//                                         onClick={() => handleDecrease(item.product)}
//                                         disabled={item.amount <= 1}
//                                     >
//                                         <MinusOutlined style={{ color: '#000', fontSize: '10px'}}/>
//                                     </Button>
//                                     <InputNumber
//                                         value={item.amount}
//                                         style={{ margin: '0 10px', width: 30 }}
//                                         min={1}
//                                         readOnly
//                                     />
//                                     <Button
//                                         icon={<PlusOutlined />}
//                                         size="small"
//                                         onClick={() => handleIncrease(item.product)}
//                                     />
//                                 </Col>
//                                 {/* Sửa lỗi tại đây */}
//                                 <Col span={4}><b>{((item.price || 0) * (item.amount || 0)).toLocaleString()}₫</b></Col>
//                                 <Col span={1}>
//                                     <DeleteOutlined
//                                         style={{ color: 'red', cursor: 'pointer'}}
//                                         onClick={() => handleRemove(item.product)}
//                                     />
//                                 </Col>
//                             </Row>
//                         ))
//                     ) : (
//                         <Row style={{ padding: 20, textAlign: 'center' }}>
//                             <Col span={24}>Giỏ hàng của bạn đang trống</Col>
//                         </Row>
//                     )}
//                 </div>

//                 <Row gutter={[20, 20]} style={{ marginTop: 30 }}>
//                     <Col span={12}>
//                         <Card style={{ padding: 20, borderRadius: 5, background: '#fff' }}>
//                             <Title level={4}>Thông tin giao hàng</Title>
//                             <Divider style={{ margin: '10px 0' }} />
//                             <div style={{ marginBottom: 8 }}>
//                                 <Text strong>Tên người dùng:</Text> {user?.name || 'Chưa có thông tin'}
//                             </div>
//                             <div style={{ marginBottom: 8 }}>
//                                 <Text strong>Số điện thoại:</Text> {user?.phone || 'Chưa có thông tin'}
//                             </div>
//                             <div style={{ marginBottom: 8 }}>
//                                 <Text strong>Địa chỉ:</Text> {user?.address || 'Chưa có thông tin'}
//                             </div>
//                             {/* Bạn có thể thêm nút "Cập nhật thông tin" nếu muốn */}
//                             {/* <Button type="link" onClick={() => navigate('/profile')}>Cập nhật thông tin</Button> */}
//                         </Card>
//                     </Col>
//                     <Col span={12}>
//                         <Card style={{ padding: 20, borderRadius: 5, background: '#fff' }}>
//                             <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
//                                 <Text>Tạm tính:</Text>
//                                 <Text>{getSubTotal().toLocaleString()}₫</Text>
//                             </div>
//                             <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
//                                 <Text>Thuế VAT(10%):</Text>
//                                 <Text>{getTaxVAT().toLocaleString()}₫</Text>
//                             </div>
//                             <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
//                                 <Text>Thuế trước bạ(12%):</Text>
//                                 <Text>{getTax().toLocaleString()}₫</Text>
//                             </div>
//                             <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
//                                 <Text>Phí giao hàng:</Text>
//                                 <Text>
//                                     {getShippingFee() === 0 ? 'Miễn phí' : `${getShippingFee().toLocaleString()}₫`}
//                                 </Text>
//                             </div>
//                             <Divider style={{ margin: '15px 0' }} />
//                             <div style={{ fontWeight: 'bold', fontSize: 18, color: 'red', margin: '10px 0', display: 'flex', justifyContent: 'space-between' }}>
//                                 <Text strong style={{ color: 'red' }}>Tổng tiền:</Text>
//                                 <Text strong style={{ color: 'red' }}>{getTotal().toLocaleString()}₫</Text>
//                             </div>
//                             <Button
//                                 type="primary"
//                                 block
//                                 size="large"
//                                 onClick={handleCheckout}
//                                 disabled={selectedItems.length === 0}
//                             >
//                                 Mua hàng ({selectedItems.length})
//                             </Button>
//                         </Card>
//                     </Col>
//                 </Row>


//                 <Modal
//                     title={<Title level={3} style={{ textAlign: 'center' }}>Chi Tiết Đơn Hàng #{lastPlacedOrder?.orderId}</Title>}
//                     open={isModalVisible}
//                     onCancel={handleCloseModal}
//                     footer={[
//                         <Button key="back" onClick={() => { navigate('/') }}>
//                             Tiếp tục mua sắm
//                         </Button>,
//                         <Button key="view" onClick={() => { navigate('/order-history') }}>
//                             Xem các đơn hàng
//                         </Button>,
//                     ]}
//                     centered
//                     width={700}
//                 >
//                     {lastPlacedOrder && (
//                         <div style={{ padding: 16 }}>
//                             <Text strong>Ngày đặt hàng: </Text><Text>{lastPlacedOrder.orderDate}</Text>
//                             <Divider />
//                             <Title level={4}>Thông tin giao hàng:</Title>
//                             <Row style={{ marginBottom: 8 }}>
//                                 <Col span={8}><Text strong>Tên người nhận:</Text></Col>
//                                 <Col span={16}><Text>{lastPlacedOrder.userName}</Text></Col>
//                             </Row>
//                             <Row style={{ marginBottom: 8 }}>
//                                 <Col span={8}><Text strong>Số điện thoại:</Text></Col>
//                                 <Col span={16}><Text>{lastPlacedOrder.userPhone}</Text></Col>
//                             </Row>
//                             <Row style={{ marginBottom: 8 }}>
//                                 <Col span={8}><Text strong>Địa chỉ giao hàng:</Text></Col>
//                                 <Col span={16}><Text>{lastPlacedOrder.userAddress}</Text></Col>
//                             </Row>
//                             <Divider />
//                             <Title level={4}>Sản phẩm đã đặt:</Title>
//                             {lastPlacedOrder.products.map((item) => (
//                                 <Row key={item.product} align="middle" style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
//                                     <Col span={4}>
//                                         <Image src={item.image} width={60} />
//                                     </Col>
//                                     <Col span={10}>
//                                         <Text strong>{item.name}</Text>
//                                     </Col>
//                                     <Col span={5}>
//                                         {/* Sửa lỗi tại đây */}
//                                         <Text>{item.amount} x {(item.price || 0).toLocaleString()}₫</Text>
//                                     </Col>
//                                     <Col span={5} style={{ textAlign: 'right' }}>
//                                         {/* Sửa lỗi tại đây */}
//                                         <Text strong>{((item.price || 0) * (item.amount || 0)).toLocaleString()}₫</Text>
//                                     </Col>
//                                 </Row>
//                             ))}
//                             <Divider />
//                             <Row justify="end" style={{ marginBottom: 8 }}>
//                                 <Col span={10} style={{ textAlign: 'right' }}><Text>Tạm tính:</Text></Col>
//                                 <Col span={6} style={{ textAlign: 'right' }}><Text>{lastPlacedOrder.subTotal.toLocaleString()}₫</Text></Col>
//                             </Row>
//                             <Row justify="end" style={{ marginBottom: 8 }}>
//                                 <Col span={10} style={{ textAlign: 'right' }}><Text>Thuế VAT (10%):</Text></Col>
//                                 <Col span={6} style={{ textAlign: 'right' }}><Text>{lastPlacedOrder.taxVAT.toLocaleString()}₫</Text></Col>
//                             </Row>
//                             <Row justify="end" style={{ marginBottom: 8 }}>
//                                 <Col span={10} style={{ textAlign: 'right' }}><Text>Thuế trước bạ (12%):</Text></Col>
//                                 <Col span={6} style={{ textAlign: 'right' }}><Text>{lastPlacedOrder.tax.toLocaleString()}₫</Text></Col>
//                             </Row>
//                             <Row justify="end" style={{ marginBottom: 8 }}>
//                                 <Col span={10} style={{ textAlign: 'right' }}><Text>Phí giao hàng:</Text></Col>
//                                 <Col span={6} style={{ textAlign: 'right' }}>
//                                     <Text>{lastPlacedOrder.shippingFee === 0 ? 'Miễn phí' : `${lastPlacedOrder.shippingFee.toLocaleString()}₫`}</Text>
//                                 </Col>
//                             </Row>
//                             <Row justify="end" style={{ marginTop: 16 }}>
//                                 <Col span={10} style={{ textAlign: 'right' }}><Title level={4} type="danger">Tổng tiền:</Title></Col>
//                                 <Col span={6} style={{ textAlign: 'right' }}><Title level={4} type="danger">{lastPlacedOrder.total.toLocaleString()}₫</Title></Col>
//                             </Row>
//                         </div>
//                     )}
//                 </Modal>
//             </div>
//         </div>
//     );
// };

// export default OrderPage;