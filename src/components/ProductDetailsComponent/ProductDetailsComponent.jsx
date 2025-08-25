import React,{ useState } from 'react'
import {Row, Col, Image} from 'antd'
import imageProductSmall from '../../anh/images/imagesmall.png'
import { WrapperInputNumber, WrapperQualityProduct, WrapperAddressProduct, WrapperPriceTextProduct, WrapperStyleImageSmall, WrapperStyleColImage, WrapperStyleNameProduct, WrapperStyleTextSell, WrapperPriceProduct } from './style'
import { StarFilled, PlusOutlined, MinusOutlined } from '@ant-design/icons'
import ButtonComponent from '../ButtonComponent/ButtonComponent'
import * as ProductService from '../../services/ProductService';
import { useQuery } from '@tanstack/react-query';
import { success, error, warning } from '../Message/MessageComponent';
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate, useLocation  } from 'react-router-dom'
import { addOrderProduct } from '../../redux/slices/OrderSlide' 

const ProductDetailsComponent = (idProduct)=> {
    const [numProduct, setNumProduct] = useState(1)
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const user = useSelector((state) => state.user)
    console.log('user', user)
    const location = useLocation()
    const onChange = (value) => {
        setNumProduct(Number(value || 1))
    }

    const productId = idProduct?.idProduct || idProduct; // Lấy idProduct nếu là object, hoặc dùng trực tiếp

    const fetchGetDetailsProduct = async (context) => {
        const id = context?.queryKey?.[1]; // Lấy id từ queryKey[1]
        if (id) {
            const res = await ProductService.getDetailsProduct(id);
            return res.data;
            }
        throw new Error("Product ID is missing");
    };
    console.log ('location', location)

    const handleChangeCount = (type) => {
        let newNumProduct = numProduct; 

        if(type === 'increase') {
            newNumProduct++;
        } else {
            newNumProduct--;
        }

        if (newNumProduct < 1) {
            newNumProduct = 1;
        }
        
        if (productDetails && newNumProduct > productDetails.countInStock) {
            warning(`Chỉ còn ${productDetails.countInStock} sản phẩm trong kho!`);
            newNumProduct = productDetails.countInStock;
        }

        setNumProduct(newNumProduct);
    };

    const { isLoading, data: productDetails, error } = useQuery({
        queryKey: ["product-details", productId], // Truyền productId trực tiếp
        queryFn: fetchGetDetailsProduct,
        enabled: !!productId && typeof productId === "string", // Chỉ chạy khi productId là string và tồn tại
        staleTime: 5 * 60 * 1000,
    });


    const renderStar = (num) => {
        const stars = [];
        const maxStars = Math.min(Math.round(num), 5);
        for (let i = 0; i < maxStars; i++) {
        stars.push(<StarFilled key={i} style={{ fontSize: '13px', color: 'yellow' }} />);
        }
            return stars;
    };
    
    const handleAddOrderProduct = () => {
        if(!user?.email) {
            navigate('/sign-in', {state: location?.pathname})
        }else {
            dispatch(addOrderProduct({
                orderItem:  {
                    name: productDetails?.name,
                    amount: numProduct,
                    image: productDetails?.image,
                    price: productDetails?.price,
                    product: productDetails?._id
                }
            }
            ))
        }
    }


    return (
        <div>
            <Row style={{padding: '16px', background: '#fff' }}>
            <Col span={10} style={{ borderRight: '1px solid #e5e5e5', paddingRight: '8px'}}>
                <Image src={productDetails?.image} alt="image product" preview={false} />
                <Row style={{marginTop: '10px', justifyContent: 'space-between'}}>
                    <WrapperStyleColImage span={4}>
                        <WrapperStyleImageSmall src={productDetails?.image}alt="image small" preview={true} />
                    </WrapperStyleColImage>
                    <WrapperStyleColImage span={4}>
                        <WrapperStyleImageSmall src={productDetails?.image}alt="image small" preview={false} />
                    </WrapperStyleColImage>
                    <WrapperStyleColImage span={4}>
                        <WrapperStyleImageSmall src={productDetails?.image}alt="image small" preview={false} />
                    </WrapperStyleColImage>
                    <WrapperStyleColImage span={4}>
                        <WrapperStyleImageSmall src={productDetails?.image}alt="image small" preview={false} />
                    </WrapperStyleColImage>
                    <WrapperStyleColImage span={4}>
                        <WrapperStyleImageSmall src={productDetails?.image}alt="image small" preview={false} />
                    </WrapperStyleColImage>
                    <WrapperStyleColImage span={4}>
                        <WrapperStyleImageSmall src={productDetails?.image}alt="image small" preview={false} />
                    </WrapperStyleColImage>
                    
                </Row>
            </Col>
            <Col span={14}>
                <WrapperStyleNameProduct>{productDetails?.name}</WrapperStyleNameProduct>
                <div style={{ marginLeft: '20px'}}>
                    {renderStar(productDetails?.rating)}
                    <WrapperStyleTextSell> | Sản phẩm chất lượng</WrapperStyleTextSell>
                </div>
                <WrapperPriceProduct>
                    <WrapperPriceTextProduct>Giá lăn bánh: {`${productDetails?.price.toLocaleString('vi-VN')} VND`}</WrapperPriceTextProduct>
                </WrapperPriceProduct>
                <WrapperAddressProduct>
                    <span>Giao đến</span>
                    <span className = 'address'>{user.address}</span> - 
                    <span className = 'change-address' onClick={() => {navigate('/profile-user')}} style={{cursor: 'pointer'}}>Đổi địa chỉ</span>
                </WrapperAddressProduct>
                <div>
                    <div style={{marginLeft: '20px'}}>Số lượng</div>
                    <WrapperQualityProduct> 
                        <button style={{ border: 'none', background: 'transparent', cursor: 'pointer'}} onClick={() => handleChangeCount('decrease')}>
                            <MinusOutlined style={{ color: '#000', fontSize: '20px'}}/>
                        </button>                     
                        <WrapperInputNumber onChange={onChange} value={numProduct} defaultValue={1} size="small" />
                        <button style={{ border: 'none', background: 'transparent' , cursor: 'pointer'}} onClick={() => handleChangeCount('increase')}>
                            <PlusOutlined style={{ color: '#000', fontSize: '20px'}}/>
                        </button>                     
                    </WrapperQualityProduct>
                </div>
                <div style={{ display: 'flex', alignItem: 'center', gap: '12px', padding: '20px'}}>
                    <ButtonComponent bordered = {false}
                        size={40}
                        styleButton={{
                            background: 'rgb(20, 152, 213)',
                            height: '48px',
                            width: '220px',
                            border: 'none',
                            borderRadius: '4px'
                        }}
                        onClick={handleAddOrderProduct}
                        textButton={'Đặt hàng'}
                        styleTextButton={{ color: '#fff', fontSize: '15px', fontWeight: '700'}}>
                    </ButtonComponent>
                    <ButtonComponent bordered = {false}
                        size={40}
                        styleButton={{
                            background: '#efefef',
                            height: '48px',
                            width: '220px',
                            border: '1px solid rgb(20, 152, 213) ',
                            borderRadius: '4px'
                        }}
                        textButton={'Đăng ký trả góp'}
                        styleTextButton={{ color: '#000000',fontSize: '15px', fontWeight: '700'}}>
                    </ButtonComponent>
                </div>
                <h3 style={{padding:'20px'}}>{productDetails?.description}</h3>
            </Col>
            </Row>
        </div>
    )
}

export default ProductDetailsComponent