
import './App.css'
import ProductManagement from './ProductManagement'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Login from './Login'
import Trangchu from './Trangchu'
import AccountManagement from './AccountManagement'
import ThongTinCaNhan from './ThongTinCaNhan'

export default function App() {
  const navigate = useNavigate()

  return (
    <Routes>
      {/* Trang chủ chung */}
      <Route path="/" element={<Trangchu />} />
      <Route path="/trang-chu" element={<Trangchu />} />

      {/* Đăng nhập */}
      <Route path="/dang-nhap" element={<Login />} />

      {/* Thông tin cá nhân */}
      <Route
        path="/thong-tin-ca-nhan"
        element={<ThongTinCaNhan />}
      />

      {/* Quản lý tài khoản */}
      <Route
        path="/quan-ly-tai-khoan"
        element={
          <AccountManagement onBack={() => navigate('/')} />
        }
      />

      {/* Quản lý sản phẩm */}
      <Route
        path="/quan-ly-san-pham"
        element={
          <ProductManagement onBack={() => navigate('/')} />
        }
      />
    </Routes>
  )
}
