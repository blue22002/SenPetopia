
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Admin() {
  const navigate = useNavigate()
  const taiKhoan = JSON.parse(localStorage.getItem('taiKhoan') || 'null')

  const laAdmin = taiKhoan?.vaiTro === 'Admin'
  const laNhanVien = taiKhoan?.vaiTro === 'NhanVien'

  useEffect(() => {
    if (!taiKhoan || (!laAdmin && !laNhanVien)) {
      navigate('/dang-nhap')
    }
  }, [taiKhoan, laAdmin, laNhanVien, navigate])

  const dangXuat = () => {
    localStorage.removeItem('taiKhoan')
    navigate('/dang-nhap')
  }

  if (!taiKhoan || (!laAdmin && !laNhanVien)) {
    return null
  }

  return (
    <div className="admin-page">
      <header>
        <h2>
          🐾 SenPetopia - {laAdmin ? 'Quản trị viên' : 'Nhân viên'}
        </h2>
        <button onClick={dangXuat}>Đăng xuất</button>
      </header>

      <main>
        <h1>Xin chào, {taiKhoan.tenDangNhap}!</h1>
        <p>Đây là trang quản trị hệ thống SenPetopia.</p>

        <div className="admin-menu">
          {laAdmin && (
            <>
              <button onClick={() => navigate('/quan-ly-tai-khoan')}>
                Quản lý tài khoản
              </button>
              <button>Quản lý nhân viên</button>
            </>
          )}

          <button>Quản lý khách hàng</button>

          <button onClick={() => navigate('/quan-ly-san-pham')}>
            Quản lý sản phẩm
          </button>

          <button onClick={() => navigate('/admin/don-hang')}>
            Quản lý đơn hàng
          </button>
        </div>
      </main>
    </div>
  )
}
