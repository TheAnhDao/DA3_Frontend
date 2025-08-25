import styled from "styled-components";
import { Card } from "antd"

export const WrapperCardStyle = styled(Card)`
    width: 300px;
    & img {
        height: 200px;
        weight: 200px;
    }
`

export const StyleNameProduct = styled.div`
    font-weight: bold;
    font-size: 18px;
    line-height: 16px;
    color: rgb(56, 56, 61)
`

export const WrapperReportText = styled.div`
    font-size: 11px;
    color: rgb(128, 128, 137);
    display: flex;
    align--items: center;
     margin : 6px 0 0px;
`

export const WrapperPriceText = styled.div`
    color: rgb(255, 66, 78);
    font-size: 16px;
    font-weight: 500;
   
`
export const WrapperDiscountText = styled.span`
    color: rgb(255, 66, 78);
    font-size: 16px;
    font-weight: 500;
`