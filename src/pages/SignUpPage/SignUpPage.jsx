import React, { useState, useEffect } from 'react';
import { Image } from 'antd';
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from './style';
import InputForm from '../../components/InputForm/InputForm';
import ButtonComponent from '../../components/ButtonComponent/ButtonComponent';
import imageLogo from '../../anh/images/AUTOHaiduong.png';
import { StarFilled, EyeInvisibleFilled, EyeFilled } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import * as UserService from '../../services/UserService';
import { useMutationHooks } from '../../hooks/useMutationHook';
import * as MessageComponent from '../../components/Message/MessageComponent';

const SignUpPage = () => {
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isShowPassword, setIsShowPassword] = useState(false);
    const [isShowConfirmPassword, setIsShowConfirmPassword] = useState(false);

    const mutation = useMutationHooks(data => UserService.signupUser(data));
    const { data, isLoading, isSuccess, isError } = mutation;

    useEffect(() => {
        if (isSuccess) {
            MessageComponent.success('Đăng ký thành công!');
            navigate('/sign-in');
        } else if (isError) {
            MessageComponent.error(data?.message || 'Đăng ký thất bại!');
        }
    }, [isSuccess, isError]);

    const handleSignUp = () => {
        if (password !== confirmPassword) {
            alert('Mật khẩu xác nhận không khớp!');
            return;
        }
        mutation.mutate({ name, phone, email, password, confirmPassword });
    };

    const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);
    const isDisabled = !name || !phone || !isValidEmail(email) || !password || !confirmPassword;

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ccc', height: '100vh' }}>
            <div style={{ width: '800px', height: 'auto', borderRadius: '10px', background: '#fff', display: 'flex', padding: '20px 0' }}>
                <WrapperContainerLeft>
                    <h1>Xin chào!</h1>
                    <p>Đăng ký tài khoản mới</p>

                    <InputForm style={{ marginBottom: '10px' }} placeholder="Họ và tên" value={name} onChange={e => setName(e)} />
                    <InputForm style={{ marginBottom: '10px' }} placeholder="Số điện thoại" value={phone} onChange={e => setPhone(e)} />
                    <InputForm style={{ marginBottom: '10px' }} placeholder="abc@gmail.com" value={email} onChange={e => setEmail(e)} />

                    <div style={{ position: 'relative', marginBottom: '10px' }}>
                        <span
                            style={{ position: 'absolute', right: '10px', top: '12px', cursor: 'pointer' }}
                            onClick={() => setIsShowPassword(!isShowPassword)}
                        >
                            {isShowPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
                        </span>
                        <InputForm
                            placeholder="Mật khẩu"
                            type={isShowPassword ? 'text' : 'password'}
                            value={password}
                            onChange={e => setPassword(e)}
                        />
                    </div>

                    <div style={{ position: 'relative' }}>
                        <span
                            style={{ position: 'absolute', right: '10px', top: '12px', cursor: 'pointer' }}
                            onClick={() => setIsShowConfirmPassword(!isShowConfirmPassword)}
                        >
                            {isShowConfirmPassword ? <EyeFilled /> : <EyeInvisibleFilled />}
                        </span>
                        <InputForm
                            placeholder="Xác nhận mật khẩu"
                            type={isShowConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e)}
                        />
                    </div>

                    {data?.status === 'ERROR' && <span style={{ color: 'red' }}>{data?.message}</span>}

                    <ButtonComponent
                        disabled={isDisabled || isLoading}
                        onClick={handleSignUp}
                        size="large"
                        styleButton={{
                            background: 'rgb(20, 152, 213)',
                            height: '48px',
                            width: '100%',
                            border: 'none',
                            borderRadius: '4px',
                            margin: '26px 0 10px'
                        }}
                        textButton={'Đăng ký'}
                        styleTextButton={{ color: '#fff', fontSize: '15px', fontWeight: '700' }}
                    />

                    <p>Bạn đã có tài khoản? <WrapperTextLight onClick={() => navigate('/sign-in')} style={{ cursor: 'pointer' }}>Đăng nhập</WrapperTextLight></p>
                </WrapperContainerLeft>

                <WrapperContainerRight>
                    <Image src={imageLogo} preview={false} alt="image-logo" height="203px" width="203px" />
                    <h3>Trang bán ô tô uy tín</h3>
                    <span>
                        <StarFilled style={{ fontSize: '13px', color: 'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color: 'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color: 'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color: 'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color: 'yellow' }} />
                    </span>
                </WrapperContainerRight>
            </div>
        </div>
    );
};

export default SignUpPage;