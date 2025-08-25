import HomePage from "../pages/Homepage/HomePage";
import OrderPage from "../pages/OrderPage/Orderpage";
import ProductsPage from "../pages/ProductsPage/ProductsPage";
import NotFoundPage from "../pages/NotFoundPage/NotFoundPage";
import TypeProductPage from "../pages/TypeProductPage/TypeProductPage";
import SignInPage from "../pages/SignInPage/SignInPage";
import SignUpPage from "../pages/SignUpPage/SignUpPage";
import ProductDetailsPage from "../pages/ProductDetailsPage/ProductDetailsPage";
import Profile from "../pages/Profile/Profile";
import Admin from "../pages/ADMIN/Admin"
import OrderHistoryPage from "../pages/OrderHistoryPage/OrderHistoryPage"

export const routes = [
    {
        path:'/',
        page: HomePage,
        isShowHeader: true
    },
    {
        path:'/order',
        page: OrderPage,
        isShowHeader: true
    },
    {
        path:'/products',
        page: ProductsPage,
        isShowHeader: true
    },
    {
        path:'/product/:type',
        page: TypeProductPage,
        isShowHeader: true
    },
    {
        path:'/sign-in',
        page: SignInPage,
        isShowHeader: false
    },
    {
        path:'/sign-up',
        page: SignUpPage,
        isShowHeader: false
    },
    {
        path:'/product-details/:id',
        page: ProductDetailsPage,
        isShowHeader: true
    },
    {
        path:'/profile-user',
        page: Profile,
        isShowHeader: true
    },
    {
        path:'/order-history',
        page: OrderHistoryPage,
        isShowHeader: true
    },
    {
        path:'/system/admin',
        page: Admin,
        isShowHeader: false,
        isPrivate: true
    },
    {
        path:'*',
        page: NotFoundPage
    },
]