import React from'react'
import { Col } from 'antd'
import { Badge, Button, Popover } from 'antd'
import { WrapperHeader, WrapperContentPopup } from './style'
import { WrapperTextHeader } from './style'
import { WrapperHeaderAccount } from './style'
import { WrapperTextHeaderSmall } from './style'
import {UserOutlined,CaretDownOutlined,ShoppingCartOutlined, AppstoreOutlined } from '@ant-design/icons';
import ButtonInputSearch from '../ButtonInputSearch/ButtonInputSearch';
import { useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import * as UserService from '../../services/UserService'
import { resetUser } from '../../redux/slices/userSlide'
import { useState, useEffect } from 'react'
import { searchProduct } from '../../redux/slices/ProductSlice'


const HeaderComponent = ({ isHiddenSearch=false , isHiddenCard = false}) => {
    const user = useSelector((state) => state.user)
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [userName, setUserName] = useState('')
    const [search, setSearch] = useState('')
    const [userAvatar, setUserAvatar] = useState('')
    const order = useSelector((state) => state.order)
    const location = useLocation()

    const handleNavigateLogin = () => {
        navigate('/sign-in')
    }

    const handleLogout = async () => {
        await UserService.logoutUser()
        dispatch(resetUser())
        navigate('/')
    }

    const handleOrderHistory = () => {
            if(!user?.email) {
                navigate('/sign-in',{state: location?.pathname})
            }else {
                navigate('/order-history')
            }
        }

    useEffect(() => {
        setUserName(user?.name)
        setUserAvatar(user?.avatar)
    }, [user?.name, user?.avatar])

    const content = (
        <div>
            <WrapperContentPopup onClick={handleLogout}>Đăng xuất</WrapperContentPopup>
            <WrapperContentPopup onClick={() =>  navigate('/profile-user')}>Thông tin người dùng</WrapperContentPopup>
            {user?.isAdmin && (
                <WrapperContentPopup onClick={() =>  navigate('/system/admin')}>Quản lý hệ thống</WrapperContentPopup>
            )}
        </div>
    )

    const onSearch = (e) => {
        setSearch(e.target.value)
        dispatch(searchProduct(e.target.value))
    }
    return (
        <div styled={{width: '100%', background: 'rgb(26, 148, 255', display: 'flex', justifyContent: 'center'}}>
            <WrapperHeader>
                <Col span={5} >
                    <WrapperTextHeader style={{cursor: 'pointer' }}onClick={() => navigate('/')}>
                        <img src="https://andu-mercedes.com/wp-content/uploads/2022/09/newlogo_2_anhlogo.png" alt="logo"
                            style={{
                                // height: '40px',
                                // width: '40px',
                                // borderRadius: '50%',
                                // objectFit: 'cover',
                                // marginLeft: '30px'
                                display: 'block',
                                minWidth: '125px',
                                width: '200px',
                                height: '50px'
                            }} />
                    </WrapperTextHeader>
                </Col>
                {!isHiddenSearch && (
                    <Col span={13} >
                    <ButtonInputSearch
                        size="large"
                        bordered = {false}
                        textButton="Tìm kiếm"
                        placeholder="Nhập tên xe"
                        onChange = {onSearch}
                    />
                </Col>
                )}
                <Col span={6} style = {{display:'flex', gap:'54px', alignItems: 'center'}}>
                <WrapperHeaderAccount>
                    {userAvatar ? (
                        <img src={userAvatar} alt="avatar" style={{
                            height: '40px',
                            width: '40px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            marginLeft: '30px'
                        }} />
                    ) : (
                        <UserOutlined style={{fontSize: '30px', marginLeft:'20px'}} />
                    )}
                    {user?.access_token?(
                        <>
                            <Popover content={content} title="" trigger="click">
                                <div style={{ cursor: 'pointer', fontWeight: 'bold'}}>{user?.name?.length ? user?.name : user?.email}</div>
                            </Popover>
                        </>       
                    ): (
                        <div onClick={handleNavigateLogin} style={{ cursor: 'pointer'}}>
                            <WrapperTextHeaderSmall>Đăng nhập/Đăng ký</WrapperTextHeaderSmall>
                            <div>
                                <WrapperTextHeaderSmall>Tài khoản</WrapperTextHeaderSmall>
                                <CaretDownOutlined />
                            </div>
                        </div>
                    )}
                </WrapperHeaderAccount> 
                {!isHiddenCard && (
                    <div onClick={() => navigate('/order')} style={{cursor: 'pointer'}} >
                        <Badge count ={order?.orderItems?.length} size="small">
                            <ShoppingCartOutlined style={{fontSize: '30px', color: '#ffffff'}} />
                        </Badge>
                        <WrapperTextHeaderSmall>Giỏ hàng</WrapperTextHeaderSmall>
                    </div>      
                )}
                <div onClick={handleOrderHistory} style={{cursor: 'pointer'}} >
                    <AppstoreOutlined  style={{fontSize: '30px', color: '#ffffff'}} />
                    <WrapperTextHeaderSmall>Xem đơn hàng</WrapperTextHeaderSmall>
                </div>               
                </Col>
            </WrapperHeader>
        </div>
    )
}

export default HeaderComponent