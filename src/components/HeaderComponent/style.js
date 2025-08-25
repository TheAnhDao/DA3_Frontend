import {Row} from "antd";
import styled from "styled-components";

export const WrapperHeader = styled(Row)`
    padding: 10px 120px;
    background-color: #132d35;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: nowrap;

`
 export const WrapperTextHeader = styled.span`
    font-size: 18px;
    color: #fff;
    font-weight: bold;
    text-align: center
 `

 export const WrapperHeaderAccount = styled.div`
    display: flex;
    align-items: center;
    color: #ffffff;
    gap: 10px
 `

 export const WrapperTextHeaderSmall = styled.span`
    font-size: 12px;
    color: #ffffff;
    font-weight: bold;
    align-items: center;
    white-space: nowrap;
 `

 export const WrapperContentPopup = styled.p`
   cursor: pointer;
   &:hover {
      color:   #00c3ff;
   }
 `

 