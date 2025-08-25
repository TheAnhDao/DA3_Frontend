import React from'react'
import { WrapperLableText, WrapperTextPrice, WrapperTextValue, WrapperContent } from './style'
import { Checkbox } from 'antd'
import { Rate } from 'antd';

const NavBarComponent = () => {
    const onChange = () => {}
    const renderContent = (type, options) => {
        switch(type) {
            case 'text':
                return options.map((option) => {
                    return (                       
                        <WrapperTextValue>{option}</WrapperTextValue>
                    )                                    
                })
            case 'checkbox': 
                return (
                    <Checkbox.Group style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }} onChange={onChange}>
                        {options.map((option) => {
                            return (
                                <Checkbox style={{ marginLeft: 0 }} value={option.value}>{option.label}</Checkbox>
                            )
                        })}
                    </Checkbox.Group>
                )
            case 'star': 
                return options.map((option) => {
                    return (
                        <div style={{display: 'flex', gap: '4px'}}>
                        <Rate style={{fontSize: '12px'}} disabled defaultValue={option} />
                        <span>{`Từ ${option} sao`} </span></div>
                    )
                })                 
            case 'price': 
                return options.map((option) => {
                    return (
                        <WrapperTextPrice>
                            {option}
                        </WrapperTextPrice>
                    )                   
                })                 
            default:
                return {}
        }
    }
    return (
        <div style={{ backgroundColor: '#ffffff'}}>
            <WrapperLableText>Dòng xe</WrapperLableText>
            <WrapperContent>
                { renderContent('text', ['SUV', 'Sedan', 'Coupe']) }
            </WrapperContent>
            <WrapperLableText>Nơi bán</WrapperLableText>
            <WrapperContent>
                { renderContent('checkbox',[
                    {value: 'a', label: 'Hà Nội'},
                    {value: 'b', label: 'Hồ Chí Minh'}
                ])}
            </WrapperContent>
            <WrapperLableText>Đánh giá</WrapperLableText>
            <WrapperContent>
                {renderContent('star', [3,4,5])}
            </WrapperContent>
            <WrapperLableText>Giá</WrapperLableText>
            <WrapperContent>
                {renderContent('price', ['Dưới 1 tỉ','Trên 1 tỉ'])}
            </WrapperContent>
        </div>
    )
}

export default NavBarComponent