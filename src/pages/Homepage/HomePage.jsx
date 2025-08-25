import React from'react'
import TypeProduct from '../../components/TypeProduct/TypeProduct'
import { WrapperTypeProduct, WrapperButtonMore, WrapperProducts } from './style'
import SliderComponent from '../../components/SliderComponent/SliderComponent'
import  slider1  from '../../anh/images/slider1.webp'
import  slider2  from '../../anh/images/slider2.png'
import CardComponent from '../../components/CardComponent/CardComponent'
import { useQuery } from '@tanstack/react-query'
import * as ProductService from '../../services/ProductService'
import { useSelector } from 'react-redux'
import { useEffect, useRef, useState } from 'react'
import { useDebounce } from '../../hooks/useDebounce'

export const arrImages = [slider1, slider2]; 

const HomePage = () => {
    const searchProduct = useSelector((state) => state.product?.search)
    const searchDebounce = useDebounce(searchProduct, 500)
    const refSearch = useRef()
    const [stateProducts, setStateProducts] = useState([])
    const [limit, setLimit] = useState(6)
    const [typeProducts, setTypeProducts] = useState([])

    const fetchProductAll = async (context) => {
        const search = context.queryKey[2]; // Lấy search từ queryKey
        const limit = context.queryKey[1]; // Lấy limit từ queryKey
        console.log("Fetching products with search:", search, "limit:", limit);
        const res = await ProductService.getAllProduct(search, limit);
        return res.data || []; // Trả về dữ liệu, mặc định là mảng rỗng nếu không có
    };

    const fetchAllTypeProduct = async () => {
        const res = await ProductService.getAlltypeProduct()
        if(res?.status === 'OK') {
            setTypeProducts(res?.data)
        }
        console.log('res',res)
    }

    const { isLoading, data: products, isPreviousData } = useQuery({
        queryKey: ['products',limit, searchDebounce], // Khóa truy vấn
        queryFn: fetchProductAll, // Hàm lấy dữ liệu
        staleTime: 5 * 60 * 1000, // Dữ liệu "tươi" trong 5 phút
        keepPreviousData: true,
    });

    useEffect(()=> {
        if(products?.length > 0) {
            setStateProducts(products)
        }
    }, [products])

    useEffect(() => {
        fetchAllTypeProduct()
    }, [])

    const productList = Array.isArray(products) ? products : [];


    return (
        
            <div className='body' style={{ width: '100%', backgroundColor: '#ccc' }}>
                <div id="container" style={{ height: '100%', width: '1270px', margin: '0 auto' }}>
                    <WrapperTypeProduct style={{fontWeight: 'bold', cursor: 'pointer'}}>
                        {typeProducts.map((item) =>{
                        return (
                            <TypeProduct name={item} key={item} />
                        )
                    })}
                    </WrapperTypeProduct>
                    <SliderComponent arrImages={arrImages} />
                    <h3 style={{ textAlign: 'center' }}>CÁC DÒNG XE MỚI NHẤT</h3>
                    {productList.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                            Không có sản phẩm nào để hiển thị.
                        </div>
                    ) : (
                        <WrapperProducts>
                            {stateProducts?.map((product) => {
                            return (
                                <CardComponent 
                                    key={product._id} 
                                    countInStock={product.countInStock} 
                                    description={product.description}
                                    image={product.image}
                                    name={product.name}
                                    price={product.price}
                                    rating={product.rating}
                                    type={product.type}
                                    discount={product.discount}
                                    selled={product.selled}
                                    id={product._id}
                                />
                            )
                        })}
                        </WrapperProducts>
                    )}
                    <div className='button' style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '10px'}} >
                        <WrapperButtonMore textButton="Xem thêm" type="outline" 
                            styleButton={{
                                border: '1px solid rgb(11, 116, 229', 
                                background: '#ffffff', 
                                width: '240px' , 
                                height: '38px', 
                                borderRadius: '4px'
                            }} 
                                disabled = {products?.total === products?.data?.length}
                                styleTextButton={{ fontWeight: 500}}
                                onClick={() => setLimit((prev) => prev + 6)}
                            />
                    </div>

                </div>                
            </div>   
        
    )
}

export default HomePage