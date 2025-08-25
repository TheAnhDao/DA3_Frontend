
import React, { useEffect, useState, useRef } from 'react';
import { WrapperHeader } from './style';
import { AppstoreAddOutlined, DeleteOutlined, EditOutlined, SaveOutlined, CloseOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space, Select } from 'antd';
import TableComponent from '../TableComponent/TableComponent';
import InputComponent from '../InputComponent/InputComponent';
import ModalComponent from '../ModalComponent/ModalComponent';
import * as ProductService from '../../services/ProductService';
import { useMutationHooks } from '../../hooks/useMutationHook';
import { success, error } from '../Message/MessageComponent';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { renderOptions } from '../../utils'

const AdminProduct = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [rowSelected, setRowSelected] = useState('');
    const [isOpenDrawer, setIsOpenDrawer] = useState(false);
    const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
    const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
    const [editingKey, setEditingKey] = useState('');
    const user = useSelector((state) => state?.user);
    const [searchText, setSearchText] = useState('')
    const [searchedColumn, setSearchedColumn] = useState('')
    const searchInput = useRef(null);
    const [typeProducts, setTypeProducts] = useState([])
    const [typeSelect, setTypeSelect] = useState('')

    const [stateProduct, setStateProduct] = useState({
        name: '',
        price: '',
        description: '',
        rating: '',
        image: '',
        type: '',
        countInStock: '',
        newType: '',
    });
    const [stateProductDetails, setStateProductDetails] = useState({
        name: '',
        price: '',
        description: '',
        rating: '',
        image: '',
        type: '',
        countInStock: '',
    });

    const [formCreate] = Form.useForm();

    const mutation = useMutationHooks(
        (data) => {
            const { name, price, description, rating, image, type, countInStock } = data;
            const res = ProductService.createProduct({ name, price, description, rating, image, type, countInStock });
            return res;
        }
    );

    const mutationUpdate = useMutationHooks(
        (dataUpdate) => {
            const { id, token, ...rests } = dataUpdate;
            const res = ProductService.updateProduct(id, token, { ...rests });
            return res;
        }
    );

    const mutationDelete = useMutationHooks(
        (data) => {
            const { id, token } = data;
            const res = ProductService.deleteProduct(id, token);
            return res;
        }
    );

    const mutationDeleteMany = useMutationHooks(
        (data) => {
            const { token, ...ids } = data;
            const res = ProductService.deleteManyProduct(ids, token);
            return res;
        }
    );

    const getAllProducts = async () => {
        const res = await ProductService.getAllProduct();
        return res.data;
    };

    const fetchAllTypeProduct = async () => {
        const res = await ProductService.getAlltypeProduct()
        return res
    }

    const { data, isLoading, isSuccess, isError } = mutation;
    const { data: dataUpdate, isSuccess: isSuccessUpdate, isError: isErrorUpdate } = mutationUpdate;
    const { data: dataDeleted, isSuccess: isSuccessDelete, isError: isErrorDelete } = mutationDelete;
    const { data: dataDeletedMany, isSuccess: isSuccessDeleteMany, isError: isErrorDeleteMany } = mutationDeleteMany;

    const { data: products, refetch } = useQuery({
        queryKey: ['products'],
        queryFn: getAllProducts,
    });

    const typeProduct = useQuery({
        queryKey: ['type-products'],
        queryFn: fetchAllTypeProduct,
    });

    const handleCancel = () => {
        setIsModalOpen(false);
        setIsOpenDrawer(false);
        formCreate.resetFields();
    };

    const handleCancelDelete = () => {
        setIsModalOpenDelete(false);
    };

    const handleDeleteProduct = () => {
        mutationDelete.mutate({ id: rowSelected, token: user?.access_token });
    };

    const handleDeleteManyProduct = (ids) => {
      mutationDeleteMany.mutate({ ids: ids, token: user?.access_token}, {
        onSettled: () => {
        refetch()
        }
      })
    }

    const fetchGetDetailsProduct = async (rowSelected) => {
        try {
            const res = await ProductService.getDetailsProduct(rowSelected);
            if (res?.data) {
                setStateProductDetails({
                    name: res.data.name,
                    price: res.data.price,
                    description: res.data.description,
                    rating: res.data.rating,
                    image: res.data.image,
                    type: res.data.type,
                    countInStock: res.data.countInStock,
                });
            } else {
                error('Không tìm thấy sản phẩm!');
            }
        } catch (err) {
            error('Lỗi khi lấy chi tiết sản phẩm!');
        } finally {
            setIsLoadingUpdate(false);
        }
    };    

    useEffect(() => {
        if (rowSelected && !editingKey) {
            setIsLoadingUpdate(true);
            fetchGetDetailsProduct(rowSelected).then(() => {
                setIsOpenDrawer(true);
            });
        }
    }, [rowSelected, editingKey]);

    const handleDetailsProduct = () => {
        if (rowSelected && !editingKey) {
            setIsLoadingUpdate(true);
            setIsOpenDrawer(true);
        }
    };

    const isEditing = (record) => record.key === editingKey;

    const edit = (record) => {
        setEditingKey(record.key);
        setStateProductDetails({ ...record });
    };

    const cancel = () => {
        setEditingKey('');
    };

    const save = (key) => {
        mutationUpdate.mutate({ id: key, token: user?.access_token, ...stateProductDetails }, {
            onSuccess: () => {
                setEditingKey('');
                success('Cập nhật sản phẩm thành công!');
                refetch();
            },
            onError: () => {
                error('Cập nhật sản phẩm thất bại!');
            },
        });
    };

    const renderAction = (text, record) => {
        const editable = isEditing(record);
        return editable ? (
            <div>
                <SaveOutlined
                    style={{ fontSize: '20px', color: 'green', cursor: 'pointer', marginRight: '10px' }}
                    onClick={() => save(record.key)}
                />
                <CloseOutlined
                    style={{ fontSize: '20px', color: 'red', cursor: 'pointer' }}
                    onClick={cancel}
                />
            </div>
        ) : (
            <div>
                <DeleteOutlined
                    style={{ fontSize: '20px', color: 'red', cursor: 'pointer', marginRight: '10px' }}
                    onClick={() => {
                        setRowSelected(record._id);
                        setIsModalOpenDelete(true);
                    }}
                />
                <EditOutlined
                    style={{ fontSize: '20px', color: 'orange', cursor: 'pointer' }}
                    onClick={() => edit(record)}
                />
            </div>
        );
    };

    const handleSearch = (selectedKeys, confirm, dataIndex) => {
        confirm();
        setSearchText(selectedKeys[0]);
        setSearchedColumn(dataIndex);
    };
    const handleReset = (clearFilters) => {
        clearFilters();
        setSearchText('');
    };
// hàm tìm kiếm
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

// Xử lý dữu liệu trên bảng
    const columns = [
        {
            title: 'Tên xe',
            dataIndex: 'name',
            sorter: (a, b) => a.name.length - b.name.length ,
            ...getColumnSearchProps('name'),
            render: (text, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <Input
                        value={stateProductDetails.name}
                        onChange={(e) => setStateProductDetails({ ...stateProductDetails, name: e.target.value })}
                    />
                ) : (
                    <a>{text}</a>
                );
            },
        },
        {
            title: 'Dòng xe',
            dataIndex: 'type',
            ...getColumnSearchProps('type'),
            render: (text, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <Input
                        value={stateProductDetails.type}
                        onChange={(e) => setStateProductDetails({ ...stateProductDetails, type: e.target.value })}
                    />
                ) : (
                    text
                );
            },
        },
        {
            title: 'Số lượng',
            dataIndex: 'countInStock',
            render: (text, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <Input
                        value={stateProductDetails.countInStock}
                        onChange={(e) => setStateProductDetails({ ...stateProductDetails, countInStock: e.target.value })}
                    />
                ) : (
                    text
                );
            },
        },
        {
            title: 'Giá bán',
            dataIndex: 'price',
            sorter: (a, b) => a.price - b.price,
            render: (price, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <Input
                        value={stateProductDetails.price}
                        onChange={(e) => setStateProductDetails({ ...stateProductDetails, price: e.target.value })}
                    />
                ) : (
                    `${price.toLocaleString('vi-VN')} VND`
                );
            },
            filters: [
                {
                    text: 'lớn hơn 3 tỷ',
                    value: '>=',
                },
                {
                    text: 'nhỏ hơn 3 tỷ',
                    value: '<=',
                }
            ],
            onFilter: (value, record) => {
                if(value === '>=') {
                    return record.price >=3000000000
                }
                return record.price <= 3000000000
            },
        },
        {
            title: 'Link ảnh',
            dataIndex: 'image',
            render: (text, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <Input
                        value={stateProductDetails.image}
                        onChange={(e) => setStateProductDetails({ ...stateProductDetails, image: e.target.value })}
                    />
                ) : (
                    text
                );
            },
        },
        {
            title: 'Đánh giá',
            dataIndex: 'rating',
            sorter: (a, b) => a.rating - b.rating,
            render: (text, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <Input
                        value={stateProductDetails.rating}
                        onChange={(e) => setStateProductDetails({ ...stateProductDetails, rating: e.target.value })}
                    />
                ) : (
                    text
                );
            },
        },
        {
            title: 'Mô tả',
            dataIndex: 'description',
            render: (text, record) => {
                const editable = isEditing(record);
                return editable ? (
                    <Input
                        value={stateProductDetails.description}
                        onChange={(e) => setStateProductDetails({ ...stateProductDetails, description: e.target.value })}
                    />
                ) : (
                    text
                );
            },
        },
        {
            title: 'Action',
            dataIndex: 'action',
            render: renderAction,
        },
    ];

    const dataTable = products ? products.map((product) => ({
        ...product,
        key: product._id,
    })) : [];

    const onFinish = () => {
        const params = {
            name: stateProduct.name,
            price: stateProduct.price,
            description: stateProduct.description,
            rating: stateProduct.rating,
            image: stateProduct.image,
            type: stateProduct.type === 'add-type' ? stateProduct.newType : stateProduct.type,
            countInStock: stateProduct.countInStock,
        }
        mutation.mutate(params);
    };

    useEffect(() => {
        if (isSuccess && data?.status === 'OK') {
            success('Thêm sản phẩm thành công!');
            handleCancel();
            refetch();
        } else if (isError) {
            error('Thêm sản phẩm thất bại!');
        }
    }, [isSuccess, isError, data]);

    useEffect(() => {
        if (isSuccessUpdate && dataUpdate?.status === 'OK') {
            success('Cập nhật sản phẩm thành công!');
            handleCancel();
            refetch();
        } else if (isErrorUpdate) {
            error('Cập nhật sản phẩm thất bại!');
        }
    }, [isSuccessUpdate, isErrorUpdate, dataUpdate]);

    useEffect(() => {
        if (isSuccessDelete && dataDeleted?.status === 'OK') {
            success('Xóa sản phẩm thành công!');
            setIsModalOpenDelete(false);
            refetch();
        } else if (isErrorDelete) {
            error('Xóa sản phẩm thất bại!');
        }
    }, [isSuccessDelete, isErrorDelete, dataDeleted]);

    useEffect(() => {
        if (isSuccessDeleteMany && dataDeletedMany?.status === 'OK') {
            success('Xóa sản phẩm thành công!');
        } else if (isErrorDeleteMany) {
            error('Xóa sản phẩm thất bại!');
        }
    }, [isSuccessDelete, isErrorDeleteMany, dataDeletedMany]);

    const handleOnchange = (e) => {
        setStateProduct({
            ...stateProduct,
            [e.target.name]: e.target.value,
        });
    };

    const handleOnchangeDetails = (e) => {
        setStateProductDetails({
            ...stateProductDetails,
            [e.target.name]: e.target.value,
        });
    };

    const handleChangeSelect = (value) => {
        setStateProduct({
        ...stateProduct,
        type: value
        })
    }


    const onUpdateProduct = () => {
        mutationUpdate.mutate({ id: rowSelected, token: user?.access_token, ...stateProductDetails });
    };

    return (
        <div>
            <WrapperHeader>Quản lý sản phẩm</WrapperHeader>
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
                    <AppstoreAddOutlined style={{ fontSize: '30px' }} />
                    Thêm
                </Button>
            </div>
            <div style={{ marginTop: '15px' }}>
                <TableComponent
                    handleDeleteManyProduct = {handleDeleteManyProduct}
                    columns={columns}
                    data={dataTable}
                    onRow={(record, rowIndex) => {
                        return {
                            onClick: (event) => {
                                if (!editingKey) setRowSelected(record._id);
                            },
                        };
                    }}
                />
            </div>
            <ModalComponent
                title="Thêm sản phẩm"
                open={isModalOpen}
                onCancel={handleCancel}
                footer={null}
            >
                <Form
                    name="basic"
                    labelCol={{ span: 6 }}
                    wrapperCol={{ span: 18 }}
                    onFinish={onFinish}
                    autoComplete="on"
                    form={formCreate}
                >
                    <Form.Item
                        label="Tên sản phẩm"
                        name="name"
                        rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
                    >
                        <InputComponent value={stateProduct.name} onChange={handleOnchange} name="name" />
                    </Form.Item>
                    <Form.Item
                        label="Dòng xe"
                        name="type"
                        rules={[{ required: true, message: 'Vui lòng nhập dòng xe!' }]}
                    >
                        <Select
                            name="type"
                            value={stateProduct.type}
                            onChange={handleChangeSelect}
                            options={renderOptions(typeProduct?.data?.data)}
                        />
                    </Form.Item>
                    {stateProduct.type === 'add-type' && (
                        <Form.Item
                            label="Dòng xe mới"
                            name="newType"
                            rules={[{ required: true, message: 'Vui lòng nhập dòng xe mới!' }]}
                        >               
                            <InputComponent value={stateProduct.newType} onChange={handleOnchange} name="newType" />
                    </Form.Item>
                    )}
                    <Form.Item
                        label="Số lượng"
                        name="countInStock"
                        rules={[{ required: true, message: 'Vui lòng nhập số lượng!' }]}
                    >
                        <InputComponent value={stateProduct.countInStock} onChange={handleOnchange} name="countInStock" />
                    </Form.Item>
                    <Form.Item
                        label="Giá"
                        name="price"
                        rules={[{ required: true, message: 'Vui lòng nhập giá!' }]}
                    >
                        <InputComponent value={stateProduct.price} onChange={handleOnchange} name="price" />
                    </Form.Item>
                    <Form.Item
                        label="Đánh giá"
                        name="rating"
                        rules={[{ required: true, message: 'Vui lòng nhập đánh giá!' }]}
                    >
                        <InputComponent value={stateProduct.rating} onChange={handleOnchange} name="rating" />
                    </Form.Item>
                    <Form.Item
                        label="Mô tả"
                        name="description"
                        rules={[{ required: true, message: 'Vui lòng nhập mô tả!' }]}
                    >
                        <InputComponent value={stateProduct.description} onChange={handleOnchange} name="description" />
                    </Form.Item>
                    <Form.Item
                        label="Hình ảnh"
                        name="image"
                        rules={[{ required: true, message: 'Vui lòng nhập link ảnh!' }]}
                    >
                        <InputComponent value={stateProduct.image} onChange={handleOnchange} name="image" />
                    </Form.Item>
                    <Form.Item wrapperCol={{ offset: 21, span: 16 }}>
                        <Button type="primary" htmlType="submit">Lưu</Button>
                    </Form.Item>
                </Form>
            </ModalComponent>
            <ModalComponent
                title="Xóa sản phẩm"
                open={isModalOpenDelete}
                onCancel={handleCancelDelete}
                onOk={handleDeleteProduct}
            >
                <div>
                    Bạn có chắc muốn xóa sản phẩm này không?
                </div>
            </ModalComponent>
        </div>
    );
};

export default AdminProduct;
