import axios from 'axios';
import { axiosJWT } from './UserService';


export const createOrder = async (data, access_token) => {
    const res = await axios.post(`${process.env.REACT_APP_API_URL}/order/create`, data, {
        headers: {
            token: `Bearer ${access_token}`, 
            'Content-Type': 'application/json'
        }
    });
    return res.data;
};

export const getAllOrdersForUser = async (userId, access_token) => {
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/order/get-all-order-for-user/${userId}`, {
        headers: {
            token: `Bearer ${access_token}`,
        }
    });
    return res.data;
};


export const getDetailsOrder = async (orderId, access_token) => {
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/order/get-details/${orderId}`, {
        headers: {
            token: `Bearer ${access_token}`,
        }
    });
    return res.data;
};

export const getAllOrders = async (access_token) => {
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/order/get-all-order`, { 
        headers: {
            token: `Bearer ${access_token}`,
        }
    });
    return res.data;
};

export const updateOrder = async (id, access_token, data) => {
    const res = await axios.put(`${process.env.REACT_APP_API_URL}/order/update-order/${id}`, data, {
        headers: {
            token: `Bearer ${access_token}`,
        }
    });
    return res.data;
};

export const deleteOrder = async (id, access_token) => {
    const res = await axios.delete(`${process.env.REACT_APP_API_URL}/order/delete-order/${id}`, {
        headers: {
            token: `Bearer ${access_token}`,
        }
    });
    return res.data;
};

export const deleteManyOrder = async (ids, access_token) => {
    const res = await axios.post(`${process.env.REACT_APP_API_URL}/order/delete-many-order`, ids, { 
        headers: {
            token: `Bearer ${access_token}`,
        }
    });
    return res.data;
};


export const getOrderStatistical = async (access_token) => {
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/order/statistical`, {
        headers: {
            token: `Bearer ${access_token}`,
        }
    });
    return res.data;
};

export const updateOrderPayment = async (id, token, data) => {
    const res = await axiosJWT.put(`${process.env.REACT_APP_API_URL}/order/${id}/payment`, data, {
        headers: {
            token : `Bearer ${token}`,
        },
    });
    return res.data;
};



// export const generatePdfInvoice = async (orderId, access_token) => {
//     // Lưu ý: Đối với việc tải file, bạn có thể cần cấu hình responseType là 'blob'
//     // hoặc sử dụng window.open nếu API trả về trực tiếp file.
//     // Cách đơn giản nhất là mở URL trong một tab mới nếu backend trả về file:
//     window.open(`${process.env.REACT_APP_API_URL}/order/generate-invoice-pdf/${orderId}?token=Bearer ${access_token}`, '_blank');

//     // Hoặc nếu bạn muốn xử lý bằng axios và lưu file từ frontend:
//     // const res = await axios.get(`${process.env.REACT_APP_API_URL}/order/generate-invoice-pdf/${orderId}`, {
//     //     headers: {
//     //         token: `Bearer ${access_token}`,
//     //     },
//     //     responseType: 'blob' // Quan trọng: nhận về dạng blob để tạo file
//     // });
//     // return res.data; // Lúc này res.data sẽ là Blob
// };
