import productReducer from './slices/ProductSlice'
import { configureStore} from '@reduxjs/toolkit'
import userReducer from './slices/userSlide'
import orderReducer from './slices/OrderSlide'

export const store = configureStore({
  reducer: {
    product: productReducer,
    user: userReducer,
    order: orderReducer
  },
})
