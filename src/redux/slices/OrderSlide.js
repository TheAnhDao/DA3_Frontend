import { createSlice } from '@reduxjs/toolkit';

const orderSlice = createSlice({
    name: 'order',
    initialState: {
        orderItems: [],
        lastPlacedOrder: null,
        shippingAddress: {},
        paymentMethod: '',
        itemsPrice: 0,
        shippingPrice: 0,
        taxPrice: 0,
        taxPriceVAT: 0,
        totalPrice: 0,
        user: '',
        isPaid: false,
        paidAt: '',
        isDelivered: false,
        deliveredAt: '',
        orderHistory: [],
        adminOrders: [],
        isLoadingAdminOrders: false,
        errorAdminOrders: null,
    },
    reducers: {
        addOrderProduct: (state, action) => {
             console.log({ state, action })
             const { orderItem } = action.payload
             const itemOrder = state?.orderItems?.find((item) => item?.product === orderItem.product)
             if (itemOrder) {
                itemOrder.amount += orderItem?.amount
            } else {
                 state.orderItems.push(orderItem)
             }
         },
         increaseAmount: (state, action) => {
             const { idProduct } = action.payload
             const itemOrder = state?.orderItems?.find((item) => item?.product === idProduct)
             itemOrder.amount++
         },
         decreaseAmount: (state, action) => {
             const { idProduct } = action.payload
             const itemOrder = state?.orderItems?.find((item) => item?.product === idProduct)
             itemOrder.amount--
         },
         removeOrderProduct: (state, action) => {
             const { idProduct } = action.payload;
             state.orderItems = state.orderItems.filter((item) => item.product !== idProduct);
         },
        clearSelectedProducts: (state, action) => {
            const selectedProductIds = action.payload;
            state.orderItems = state.orderItems.filter(item => !selectedProductIds.includes(item.product));
        },
        setLastPlacedOrder: (state, action) => {
            state.lastPlacedOrder = action.payload;
            // Thêm đơn hàng vừa đặt vào lịch sử
            state.orderHistory.push(action.payload);
        },
        clearLastPlacedOrder: (state) => {
            state.lastPlacedOrder = null;
        },
        // Thêm reducer để xóa toàn bộ lịch sử (nếu cần cho mục đích test)
        clearOrderHistory: (state) => {
            state.orderHistory = [];
        },

        updateOrderStatus: (state, action) => {
            const { orderId, isPaid, paidAt, isDelivered, deliveredAt } = action.payload;

            const orderIndexInHistory = state.orderHistory.findIndex(order => order._id === orderId);
            if (orderIndexInHistory !== -1) {
                state.orderHistory[orderIndexInHistory].isPaid = isPaid !== undefined ? isPaid : state.orderHistory[orderIndexInHistory].isPaid;
                state.orderHistory[orderIndexInHistory].paidAt = paidAt !== undefined ? paidAt : state.orderHistory[orderIndexInHistory].paidAt;
                state.orderHistory[orderIndexInHistory].isDelivered = isDelivered !== undefined ? isDelivered : state.orderHistory[orderIndexInHistory].isDelivered;
                state.orderHistory[orderIndexInHistory].deliveredAt = deliveredAt !== undefined ? deliveredAt : state.orderHistory[orderIndexInHistory].deliveredAt;
            }

            const orderIndexInAdminOrders = state.adminOrders.findIndex(order => order._id === orderId);
            if (orderIndexInAdminOrders !== -1) {
                state.adminOrders[orderIndexInAdminOrders].isPaid = isPaid !== undefined ? isPaid : state.adminOrders[orderIndexInAdminOrders].isPaid;
                state.adminOrders[orderIndexInAdminOrders].paidAt = paidAt !== undefined ? paidAt : state.adminOrders[orderIndexInAdminOrders].paidAt;
                state.adminOrders[orderIndexInAdminOrders].isDelivered = isDelivered !== undefined ? isDelivered : state.adminOrders[orderIndexInAdminOrders].isDelivered;
                state.adminOrders[orderIndexInAdminOrders].deliveredAt = deliveredAt !== undefined ? deliveredAt : state.adminOrders[orderIndexInAdminOrders].deliveredAt;
            }
        },

        setAdminOrders: (state, action) => {
            state.adminOrders = action.payload;
            state.isLoadingAdminOrders = false;
            state.errorAdminOrders = null;
        },
        setLoadingAdminOrders: (state, action) => {
            state.isLoadingAdminOrders = action.payload;
        },
        setErrorAdminOrders: (state, action) => {
            state.errorAdminOrders = action.payload;
        }
    },
});

export const {
    addOrderProduct,
    increaseAmount,
    decreaseAmount,
    removeOrderProduct,
    clearSelectedProducts,
    setLastPlacedOrder,
    clearLastPlacedOrder,
    clearOrderHistory,
    updateOrderStatus,
    setAdminOrders,
    setLoadingAdminOrders,
    setErrorAdminOrders
} = orderSlice.actions;

export default orderSlice.reducer;