import React, { useEffect, useState } from 'react';
import { WrapperHeader, WrapperContentProfile, WrapperLabel, WrapperInput } from './style';
import InputForm from '../../components/InputForm/InputForm';
import ButtonComponent from '../../components/ButtonComponent/ButtonComponent';
import { useSelector, useDispatch } from 'react-redux';
import * as UserService from '../../services/UserService';
 import { useMutationHooks } from '../../hooks/useMutationHook'
import * as message from '../../components/Message/MessageComponent';
import { updateUser } from '../../redux/slices/userSlide';
import { Button, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { getBase64 } from '../../utils'
import { IdcardOutlined } from '@ant-design/icons'

const Profile = () => {
    const user = useSelector((state) => state.user);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [avatar, setAvatar] = useState('');
    const [preview, setPreview] = useState(null);

    const mutation = useMutationHooks(
        (data) => 
            UserService.updateUser(user?.id, data, user?.access_token)
    );
    const dispatch = useDispatch();

    const { data, isSuccess, isError, isLoading } = mutation;
    console.log('mutation data:', data);

    useEffect(() => {
        if (user) {
            setName(user?.name || '');
            setEmail(user?.email || '');
            setPhone(user?.phone || '');
            setAddress(user?.address || '');
            setAvatar(user?.avatar || '');
        }
    }, [user]);

    // const handleGetDetailsUser = useCallback(async (id, token) => {
    // try {
    //     const res = await UserService.getDetailsUser(id, token);
    //     dispatch(updateUser({ ...res?.data, access_token: token }));
    // } catch (error) {
    //     console.error('Error in handleGetDetailsUser:', error.message);
    //     message.error(error.message);
    // }
    // }, [dispatch]);

    // useEffect(() => {
    // if (isSuccess && data?.data) {
    //     message.success();
    //     if (user?.id && user?.access_token) {
    //         handleGetDetailsUser(user.id, user.access_token);
    //     }
    // } else if (isError && mutation.error) {
    //     message.error();
    //     console.error('Mutation error:', mutation.error.message);
    // }
    // }, [isSuccess, isError, data, user?.id, user?.access_token, handleGetDetailsUser, mutation.error]);


    useEffect(() => {
        if (isSuccess && data?.data) {
            message.success();
            if (user?.id && user?.access_token) {
                handleGetDetailsUser(user?.id, user?.access_token);
            }
        } else if (isError) {
            message.error();
            console.error('Mutation error:', mutation.error?.message);
        }
    }, [isSuccess, isError, data, user?.id, user?.access_token]);

    const handleGetDetailsUser = async (id, token) => {
        try {
            const res = await UserService.getDetailsUser(id, token);
            dispatch(updateUser({ ...res?.data, access_token: token })); 
        } catch (error) {
            console.error('Error in handleGetDetailsUser:', error.message);
            message.error(error.message);
        }
    };

    const handleOnchangeName = (value) => {
        setName(value);
    };
    const handleOnchangeEmail = (value) => {
        setEmail(value);
    };
    const handleOnchangePhone = (value) => {
        setPhone(value);
    };
    const handleOnchangeAddress = (value) => {
        setAddress(value);
    };
    const handleOnchangeAvatar = async ({fileList}) => {
        const file = fileList[0]
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj)
        }
        setAvatar(file.preview)

        
    };

    const handleUpdate = () => {
        if (!user?.id || !user?.access_token) {
            message.error('ID hoặc token không hợp lệ');
            return;
        }
        mutation.mutate({ name, email, phone, address, avatar });
    };

    return (
        <div style={{ width: '1270px', margin: '20px auto', height: '700px' }}>
            <WrapperContentProfile>
                <WrapperHeader><IdcardOutlined />  Thông tin người dùng</WrapperHeader>
                <WrapperInput>
                    <WrapperLabel htmlFor="name">Name</WrapperLabel>
                    <InputForm style={{ width: '300px' }} value={name} onChange={handleOnchangeName} />
                    <ButtonComponent
                        onClick={handleUpdate}
                        size="40"
                        styleButton={{
                            background: 'rgb(255, 255, 255)',
                            height: '30px',
                            width: 'fit-content',
                            border: '1px solid rgb(20, 152, 213)',
                            borderRadius: '4px',
                            padding: '6px', 
                        }}
                        textButton={'Cập nhật'}
                        styleTextButton={{ color: 'rgb(20, 152, 213)', fontSize: '15px', fontWeight: '700' }}
                    />
                </WrapperInput>
                <WrapperInput>
                    <WrapperLabel htmlFor="email">Email</WrapperLabel>
                    <InputForm style={{ width: '300px' }} value={email} onChange={handleOnchangeEmail} />
                    <ButtonComponent
                        onClick={handleUpdate}
                        size="40"
                        styleButton={{
                            background: 'rgb(255, 255, 255)',
                            height: '30px',
                            width: 'fit-content',
                            border: '1px solid rgb(20, 152, 213)',
                            borderRadius: '4px',
                            padding: '6px', 
                        }}
                        textButton={'Cập nhật'}
                        styleTextButton={{ color: 'rgb(20, 152, 213)', fontSize: '15px', fontWeight: '700' }}
                    />
                </WrapperInput>
                <WrapperInput>
                    <WrapperLabel htmlFor="phone">Phone</WrapperLabel>
                    <InputForm style={{ width: '300px' }} value={phone} onChange={handleOnchangePhone} />
                    <ButtonComponent
                        onClick={handleUpdate}
                        size="40"
                        styleButton={{
                            background: 'rgb(255, 255, 255)',
                            height: '30px',
                            width: 'fit-content',
                            border: '1px solid rgb(20, 152, 213)',
                            borderRadius: '4px',
                            padding: '6px', 
                        }}
                        textButton={'Cập nhật'}
                        styleTextButton={{ color: 'rgb(20, 152, 213)', fontSize: '15px', fontWeight: '700' }}
                    />
                </WrapperInput>
                <WrapperInput>
                    <WrapperLabel htmlFor="address">Address</WrapperLabel>
                    <InputForm style={{ width: '300px' }} value={address} onChange={handleOnchangeAddress} />
                    <ButtonComponent
                        onClick={handleUpdate}
                        size="40"
                        styleButton={{
                            background: 'rgb(255, 255, 255)',
                            height: '30px',
                            width: 'fit-content',
                            border: '1px solid rgb(20, 152, 213)',
                            borderRadius: '4px',
                            padding: '6px', 
                        }}
                        textButton={'Cập nhật'}
                        styleTextButton={{ color: 'rgb(20, 152, 213)', fontSize: '15px', fontWeight: '700' }}
                    />
                </WrapperInput>
                <WrapperInput>
                    <WrapperLabel htmlFor="avatar">Avatar</WrapperLabel>
                    <Upload onChange={handleOnchangeAvatar} >
                        <Button icon={<UploadOutlined />}>Upload</Button>
                    </Upload>
                    {avatar && (
                        <img src={avatar} style={{
                            height: '60px',
                            width: '60px',
                            borderRadius: '50%',
                            objectFit: 'cover'
                        }} alt="avatar"/>
                    )}
                    <ButtonComponent
                        onClick={handleUpdate}
                        size= "40px"
                        styleButton={{
                            background: 'rgb(255, 255, 255)',
                            height: '30px',
                            width: 'fit-content',
                            border: '1px solid rgb(20, 152, 213)',
                            borderRadius: '4px',
                            padding: '6px', 
                        }}
                        textButton={'Cập nhật'}
                        styleTextButton={{ color: 'rgb(20, 152, 213)', fontSize: '15px', fontWeight: '700' }}>
                    </ButtonComponent>
                </WrapperInput>
            </WrapperContentProfile>
            {isLoading && <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>}
        </div>
    );
};

export default Profile;

