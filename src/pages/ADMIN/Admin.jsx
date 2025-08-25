import React,{ useState } from'react'
import { Menu } from 'antd'
import { getItem } from '../../utils'
import { UserOutlined, CarOutlined, ShoppingCartOutlined, DashboardOutlined } from '@ant-design/icons'
import HeaderCoponent from '../../components/HeaderComponent/HeaderComponent'
import AdminUser from '../../components/AdminUser/AdminUser'
import AdminProduct from '../../components/AdminProduct/AdminProduct'
import AdminOrder from '../../components/AdminOrder/AdminOrder'
import AdminDashboard from '../../components/AdminDashboard/AdminDashboard'

const Admin = () => {
    const items = [
        getItem('Quản lý người dùng', 'user', <UserOutlined  />), 
        getItem('Quản lý sản phẩm', 'product', <CarOutlined />),
        getItem('Quản lý đơn hàng', 'order', <ShoppingCartOutlined />),
        getItem('Thống kê', 'dashboard', <DashboardOutlined />)
    ];
    const [keySelected, setKeySelected ] = useState('')

    const renderPage = (key) => {
        switch(key) {
            case 'user':
                return (
                    <AdminUser/>
                )
            case 'product':
                return(
                    <AdminProduct/>
                )
            case 'order':
                return(
                    <AdminOrder/>
                )
            case 'dashboard':
                return(
                    <AdminDashboard/>
                )
            default:
                return <></>
        }
    }

    const handleOnClick = ({ key }) => {
        setKeySelected(key)
    }
    console.log('keySelected', keySelected)
    
    return (
        <>
            <HeaderCoponent isHiddenSearch isHiddenCard />
            <div style={{ display: 'flex'}}>
            <Menu
                onClick={handleOnClick}
                style={{ width: 256, boxShadow: '1px 1px 2px #ccc', height: '100vh' }}
                items={items}
            />
            <div style={{ flex: 1, padding: '15px'}}>
                {/* {keySelected === '6' && <span>Key là 6</span>} */}
                {renderPage(keySelected)}
            </div>
            </div>
        </>
    )
}

export default Admin