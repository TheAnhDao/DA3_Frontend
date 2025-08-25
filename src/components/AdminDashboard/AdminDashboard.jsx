// src/pages/AdminDashboard/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Spin, Typography, Space, Tag, Divider } from 'antd';
import { DollarOutlined, ShoppingCartOutlined, UserOutlined, TagOutlined, BoxPlotOutlined, SolutionOutlined } from '@ant-design/icons'; // Thêm icon mới nếu cần
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import * as OrderService from '../../services/OrderService';
import * as UserService from '../../services/UserService';
import { convertPrice } from '../../utils';
import { Line } from '@ant-design/charts';

const { Title } = Typography;

const AdminDashboard = () => {
    const user = useSelector((state) => state?.user);
    const [dailyRevenueData, setDailyRevenueData] = useState([]);
    const [dailyNewUsersData, setDailyNewUsersData] = useState([]);

    const daysToLookBack = 7;

    const { data: orderStatisticalData, isLoading: isLoadingOrderStatistical } = useQuery({
        queryKey: ['orderStatistical'],
        queryFn: () => OrderService.getOrderStatistical(user?.access_token), // Đảm bảo tên hàm đúng
        enabled: !!user?.access_token,
    });

    const { data: userStatisticalData, isLoading: isLoadingUserStatistical } = useQuery({
        queryKey: ['userStatistical'],
        queryFn: () => UserService.getUserStatistical(user?.access_token),
        enabled: !!user?.access_token,
    });

    const fillMissingDailyData = (rawData, valueKey, typeLabel, days) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const allDates = [];
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            allDates.push(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
        }

        const dataMap = new Map();
        rawData.forEach(item => {
            const dateKey = `${item._id.day}/${item._id.month}/${item._id.year}`;
            dataMap.set(dateKey, item[valueKey]);
        });

        return allDates.map(date => ({
            date: date,
            value: dataMap.get(date) || 0,
            type: typeLabel,
        }));
    };

    useEffect(() => {
        if (orderStatisticalData?.data?.dailyRevenue) {
            const formattedData = fillMissingDailyData(
                orderStatisticalData.data.dailyRevenue,
                'total',
                'Doanh thu',
                daysToLookBack
            );
            setDailyRevenueData(formattedData);
        }
    }, [orderStatisticalData, daysToLookBack]);

    useEffect(() => {
        if (userStatisticalData?.data?.dailyNewUsers) {
            const formattedData = fillMissingDailyData(
                userStatisticalData.data.dailyNewUsers,
                'count',
                'Người dùng mới',
                daysToLookBack
            );
            setDailyNewUsersData(formattedData);
        }
    }, [userStatisticalData, daysToLookBack]);

    const configRevenue = {
        data: dailyRevenueData,
        xField: 'date',
        yField: 'value',
        seriesField: 'type',
        point: { size: 5, shape: 'diamond' },
        tooltip: {
            showMarkers: false,
            formatter: (datum) => {
                return { name: 'Doanh thu', value: convertPrice(datum.value) };
            }
        },
        label: { style: { fill: '#aaa' } },
        yAxis: { label: { formatter: (v) => `${convertPrice(v)}` } },
        lineStyle: { lineWidth: 2 },
        height: 300,
        xAxis: {
            nice: false,
            tickMethod: (data) => {
                const dates = [...new Set(data.map(d => d.date))].sort((a, b) => {
                    const [dayA, monthA, yearA] = a.split('/').map(Number);
                    const [dayB, monthB, yearB] = b.split('/').map(Number);
                    return new Date(yearA, monthA - 1, dayA) - new Date(yearB, monthB - 1, dayB);
                });
                return dates;
            },
            label: {
                 autoRotate: false,
                 formatter: (val) => {
                     const parts = val.split('/');
                     return `${parts[0]}/${parts[1]}`;
                 }
            }
        },
    };

    const configNewUsers = {
        data: dailyNewUsersData,
        xField: 'date',
        yField: 'value',
        seriesField: 'type',
        point: { size: 5, shape: 'circle' },
        tooltip: { showMarkers: false },
        label: { style: { fill: '#aaa' } },
        yAxis: { label: { formatter: (v) => `${v}` } },
        lineStyle: { lineWidth: 2 },
        height: 300,
        xAxis: {
            nice: false,
            tickMethod: (data) => {
                const dates = [...new Set(data.map(d => d.date))].sort((a, b) => {
                    const [dayA, monthA, yearA] = a.split('/').map(Number);
                    const [dayB, monthB, yearB] = b.split('/').map(Number);
                    return new Date(yearA, monthA - 1, dayA) - new Date(yearB, monthB - 1, dayB);
                });
                return dates;
            },
            label: {
                 autoRotate: false,
                 formatter: (val) => {
                     const parts = val.split('/');
                     return `${parts[0]}/${parts[1]}`;
                 }
            }
        },
    };

    return (
        <Spin spinning={isLoadingOrderStatistical || isLoadingUserStatistical}>
            <Title level={2}>Thống kê & Báo cáo</Title>
            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Tổng doanh thu"
                            value={orderStatisticalData?.data?.totalRevenue || 0}
                            formatter={(value) => convertPrice(value)}
                            prefix={<DollarOutlined />}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Tổng đơn hàng"
                            value={orderStatisticalData?.data?.totalOrders || 0}
                            prefix={<ShoppingCartOutlined />}
                            valueStyle={{ color: '#0050b3' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Sản phẩm đã bán"
                            value={orderStatisticalData?.data?.totalSoldProducts || 0}
                            prefix={<TagOutlined />}
                            valueStyle={{ color: '#d46b08' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Sản phẩm tồn kho"
                            value={orderStatisticalData?.data?.totalProductsInStock || 0}
                            prefix={<BoxPlotOutlined />}
                            valueStyle={{ color: '#eb2f96' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Khách hàng đã mua"
                            value={orderStatisticalData?.data?.totalCustomers || 0}
                            prefix={<SolutionOutlined />} 
                            valueStyle={{ color: '#13c2c2' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Tổng người dùng"
                            value={userStatisticalData?.data?.totalUsers || 0}
                            prefix={<UserOutlined />}
                            valueStyle={{ color: '#722ed1' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Divider orientation="left">Doanh thu {daysToLookBack} ngày gần nhất</Divider>
            <Row>
                <Col span={24}>
                    <Card bordered={false}>
                        {dailyRevenueData.length > 0 ? (
                            <Line {...configRevenue} />
                        ) : (
                            <p>Không có dữ liệu doanh thu để hiển thị biểu đồ.</p>
                        )}
                    </Card>
                </Col>
            </Row>

            <Divider orientation="left">Người dùng mới {daysToLookBack} ngày gần nhất</Divider>
            <Row>
                <Col span={24}>
                    <Card bordered={false}>
                        {dailyNewUsersData.length > 0 ? (
                            <Line {...configNewUsers} />
                        ) : (
                            <p>Không có dữ liệu người dùng mới để hiển thị biểu đồ.</p>
                        )}
                    </Card>
                </Col>
            </Row>
        </Spin>
    );
};

export default AdminDashboard;