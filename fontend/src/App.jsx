
import './App.css'
import ProductManagement from './ProductManagement'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Login from './Login'
import Trangchu from './Trangchu'
import Admin from './Admin'
import Customer from './Customer'
import AccountManagement from './AccountManagement'
import ThongTinCaNhan from './ThongTinCaNhan'
import GioHang from './GioHang'

export default function App() {
  const navigate = useNavigate()

  return (
    <Routes>
      {/* Trang chủ */}
      <Route path="/" element={<Trangchu />} />
      <Route path="/trang-chu" element={<Trangchu />} />

      {/* Đăng nhập */}
      <Route path="/dang-nhap" element={<Login />} />

      {/* Trang quản trị */}
      <Route path="/admin" element={<Admin />} />

      {/* Trang khách hàng */}
      <Route path="/khach-hang" element={<Customer />} />

      {/* Giỏ hàng */}
      <Route path="/gio-hang" element={<GioHang />} />

      {/* Thông tin cá nhân */}
      <Route
        path="/thong-tin-ca-nhan"
        element={<ThongTinCaNhan />}
      />

      {/* Quản lý tài khoản */}
      <Route
        path="/quan-ly-tai-khoan"
        element={
          <AccountManagement onBack={() => navigate('/admin')} />
        }
      />

      {/* Quản lý sản phẩm */}
      <Route
        path="/quan-ly-san-pham"
        element={
          <ProductManagement onBack={() => navigate('/admin')} />
        }
      />
    </Routes>
  )
}
