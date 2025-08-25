import React from 'react'
import { Image } from 'antd'
import { WrapperContainerLeft, WrapperContainerRight, WrapperTextLight } from './style'
import InputForm from '../../components/InputForm/InputForm'
import ButtonComponent from '../../components/ButtonComponent/ButtonComponent'
import imageLogo from '../../anh/images/AUTOHaiduong.png'
import { EyeInvisibleFilled, StarFilled, EyeFilled } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import * as UserService from '../../services/UserService'
import { useMutationHooks } from '../../hooks/useMutationHook'
import * as MessageComponent from '../../components/Message/MessageComponent'
import { jwtDecode }  from 'jwt-decode'
import { useDispatch }  from 'react-redux'
import userSlide from '../../redux/slices/userSlide'
import { updateUser } from '../../redux/slices/userSlide';
import { useNavigate, useLocation  } from 'react-router-dom'

const SignInPage = ()=> {
    const navigate = useNavigate()

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const dispatch = useDispatch();
    const location = useLocation()
    const mutation = useMutationHooks (
        data => UserService.loginUser(data) 
    );
    const { data, isSuccess }  = mutation;
    useEffect(() => {
        console.log('location', location)
        if (isSuccess) {
            if(location?.state){
                navigate(location?.state)
            }else {
                navigate('/')
            }
            MessageComponent.success('Đăng nhập thành công!');
            console.log('data', data);
            localStorage.setItem('access_token', JSON.stringify(data?.access_token));
            if (data?.access_token){
                const decoded = jwtDecode(data?.access_token);
                console.log('decode', decoded);
                if(decoded?.id){
                    handleGetDetailsUser(decoded?.id, data?.access_token);
                }
            }
        }
    }, [ isSuccess ]);

    const handleGetDetailsUser = async (id, token) => {
        const res = await UserService.getDetailsUser(id, token);
        dispatch(updateUser({...res?.data, access_token: token}))
        console.log('res',res)
    }

    const handleOnchangeEmail = (value) => {
        setEmail(value);
    };

    const handleOnchangePassword = (value) => {
        setPassword(value);
    };

    const handleSignIn = () => {
        mutation.mutate({ email, password });
        console.log('Sign-in',email, password );
    }
    
    const handleNavigateSignup = () => {
         navigate('/sign-up')
    }
    const [ isShowPassword, setIsShowPassword] = useState(false)
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background:'#ccc', height: '100vh' }}>
            <div style={{ width: '800px', height: '445px', borderRadius: '10px', background: '#fff',display: 'flex'}}>
                <WrapperContainerLeft>
                    <h1>Đăng nhập</h1>
                    <p>Đăng nhập hoặc tạo tài khoản</p>
                    <InputForm style={{ marginBottom: '10px'}} placeholder="abc@gmail.com" value={email} onChange={handleOnchangeEmail}/>
                    <div style={{ position: 'relative'}}>
                        <span 
                            style={{ position: 'absolute', right: '10px', top: '12px', cursor: 'pointer' }}
                            onClick={() => setIsShowPassword(!isShowPassword)}
                        >   
                            { isShowPassword ? <EyeFilled /> : <EyeInvisibleFilled/> }
                        </span>
                        <InputForm placeholder="password" 
                        type={isShowPassword ? "text" : "password"} 
                        value={password} 
                        onChange={handleOnchangePassword} />
                    </div>
                    {data?.status === 'ERROR' && <span style={{ color: 'red'}}>{data?.message}</span>}
                    
                    <ButtonComponent 
                        disabled = {!email.length || !password.length}
                        onClick={handleSignIn}
                        size="large" 
                        styleButton={{
                            background: 'rgb(20, 152, 213)',
                            height: '48px',
                            width: '100%',
                            border: 'none',
                            borderRadius: '4px',
                            margin: '26px 0 10px'
                        }}
                        textButton={'Đăng nhập'}
                        styleTextButton={{ color: '#fff', fontSize: '15px', fontWeight: '700'}}>
                    </ButtonComponent>
                    
                    <p><WrapperTextLight>Quên mật khẩu?</WrapperTextLight></p>
                    <p>Chưa có tài khoản? <WrapperTextLight onClick={handleNavigateSignup} style={{ cursor: 'pointer'}}>Tạo tài khoản</WrapperTextLight></p>
                </WrapperContainerLeft>
                <WrapperContainerRight>
                    <Image src={imageLogo} preview={false} alt="image-logo" height="203px" width="203px"/>
                    <h3>Trang bán ô tô uy tín</h3>
                    <span>
                        <StarFilled style={{ fontSize: '13px', color :'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color :'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color :'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color :'yellow' }} />
                        <StarFilled style={{ fontSize: '13px', color :'yellow' }} />
                    </span>
                </WrapperContainerRight>
            </div>
        </div>
    )
}

export default SignInPage