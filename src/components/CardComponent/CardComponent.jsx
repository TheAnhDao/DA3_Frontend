import React from'react'
import { WrapperCardStyle } from './style'
import { StyleNameProduct } from './style'
import { WrapperReportText } from './style'
import { WrapperPriceText } from './style'
import { WrapperDiscountText } from './style'
import {StarFilled} from '@ant-design/icons';
import { WrapperStyleTextSell } from '../ProductDetailsComponent/style'
import { useNavigate } from 'react-router-dom'


const CardComponent = (props) => {
    const {countInStock, description, image, name, price, rating, type, discount, selled, id} = props
    const navigate = useNavigate()
    const handleDetailsProduct = (id) =>{
        navigate(`/product-details/${id}`)
    }
    return (
        <WrapperCardStyle
            hoverable
            styles={{ header: { width: '300px', height: '200px' }, body: { padding: '10px' } }}
            style={{ width: 350 }}
            cover={<img alt="example" src={image}
            onClick={() => handleDetailsProduct(id)}
            />}
        >
            <div style={{textAlign: 'center'}}>
                <StyleNameProduct>{name}</StyleNameProduct>
                <WrapperPriceText>
                    Giá chỉ từ:  <span style={{ marginRight: '8px' }}>{price?.toLocaleString('vi-VN')}  VND</span>
                </WrapperPriceText>
            </div>
        </WrapperCardStyle>
    )
}

export default CardComponent