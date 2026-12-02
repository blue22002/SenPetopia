
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = 'https://senpetopia-api.onrender.com/api/TaiKhoan'
const DIA_CHI_API = 'https://senpetopia-api.onrender.com/api/DiaChiGiaoHang'

export default function ThongTinCaNhan() {
  const navigate = useNavigate()

  const taiKhoan = JSON.parse(
    localStorage.getItem('taiKhoan') || 'null'
  )

  const [thongTin, setThongTin] = useState(null)
  const [matKhauCu, setMatKhauCu] = useState('')
  const [matKhauMoi, setMatKhauMoi] = useState('')
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [maKh, setMaKh] = useState('')
  const [danhSachDiaChi, setDanhSachDiaChi] = useState([])
  const [hoTenNguoiNhan, setHoTenNguoiNhan] = useState('')
  const [sdtNguoiNhan, setSdtNguoiNhan] = useState('')
  const [diaChiChiTiet, setDiaChiChiTiet] = useState('')

  const taiDanhSachDiaChi = async (idKhachHang) => {
  const res = await fetch(
    `${DIA_CHI_API}/khach-hang/${idKhachHang}`
  )

  if (!res.ok) {
    throw new Error('Không thể tải danh sách địa chỉ.')
  }

  const data = await res.json()
  setDanhSachDiaChi(data)
}
 
const themDiaChi = async (e) => {
  e.preventDefault()

  try {
    const res = await fetch(DIA_CHI_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        maKh,
        hoTenNguoiNhan,
        sdtNguoiNhan,
        diaChiChiTiet,
        laMacDinh: danhSachDiaChi.length === 0
      })
    })

    if (!res.ok) {
      throw new Error('Thêm địa chỉ thất bại.')
    }

    alert('Thêm địa chỉ thành công!')

    setHoTenNguoiNhan('')
    setSdtNguoiNhan('')
    setDiaChiChiTiet('')

    await taiDanhSachDiaChi(maKh)
  } catch (err) {
    alert(err.message)
  }
}
 
useEffect(() => {
  const khoiTao = async () => {
    if (!taiKhoan) {
      navigate('/dang-nhap')
      return
    }

    try {
      const res = await fetch(`${API_URL}/thong-tin/${taiKhoan.maTk}`)

      if (!res.ok) throw new Error()

      const data = await res.json()
      setThongTin(data)

      if (taiKhoan.vaiTro === 'KhachHang') {
        const resKh = await fetch(
          `https://senpetopia-api.onrender.com/api/KhachHang/theo-tai-khoan/${taiKhoan.maTk}`
        )

        if (!resKh.ok) {
          throw new Error('Không tìm thấy thông tin khách hàng.')
        }

        const dataKh = await resKh.json()
        setMaKh(dataKh.maKh)

        await taiDanhSachDiaChi(dataKh.maKh)
      }
    } catch (err) {
      setError(err.message || 'Không thể tải thông tin tài khoản.')
    } finally {
      setLoading(false)
    }
  }

  khoiTao()
}, [])


  const doiMatKhau = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    if (matKhauMoi.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự.')
      return
    }

    if (matKhauMoi !== xacNhanMatKhau) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }

    try {
      const res = await fetch(
        `${API_URL}/doi-mat-khau/${taiKhoan.maTk}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            matKhauCu,
            matKhauMoi
          })
        }
      )

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Đổi mật khẩu thất bại.')
      }

      setMessage(data.message || 'Đổi mật khẩu thành công!')
      setMatKhauCu('')
      setMatKhauMoi('')
      setXacNhanMatKhau('')
    } catch (err) {
      setError(err.message || 'Không thể kết nối đến máy chủ.')
    }
  }

  if (loading) {
    return <p>Đang tải thông tin...</p>
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <button
          className="profile-back-btn"
          onClick={() => navigate('/')}
        >
          ← Quay lại cửa hàng
        </button>

        <h1>Thông tin cá nhân</h1>
        <p>Quản lý thông tin tài khoản SenPetopia</p>

        {error && <p className="profile-error">{error}</p>}

        {thongTin && (
          <div className="profile-info">
            <div className="profile-avatar">🐶</div>

            <div className="profile-field">
              <label>Mã tài khoản</label>
              <strong>{thongTin.maTk}</strong>
            </div>

            <div className="profile-field">
              <label>Tên đăng nhập</label>
              <strong>{thongTin.tenDangNhap}</strong>
            </div>

            <div className="profile-field">
              <label>Vai trò</label>
              <strong>{thongTin.vaiTro}</strong>
            </div>

            <div className="profile-field">
              <label>Trạng thái</label>
              <strong>{thongTin.trangThai}</strong>
            </div>

            <div className="profile-field">
              <label>Ngày tạo</label>
              <strong>
                {thongTin.ngayTao
                  ? new Date(thongTin.ngayTao).toLocaleString('vi-VN')
                  : 'Chưa có thông tin'}
              </strong>
            </div>
          </div>
        )}

{taiKhoan?.vaiTro === 'KhachHang' && (
  <div className="profile-address">
    <h2>Địa chỉ giao hàng</h2>
    <p>Quản lý địa chỉ nhận hàng của bạn</p>

    <form onSubmit={themDiaChi}>
      <input
        type="text"
        placeholder="Họ tên người nhận"
        value={hoTenNguoiNhan}
        onChange={e => setHoTenNguoiNhan(e.target.value)}
        required
      />

      <input
        type="tel"
        placeholder="Số điện thoại người nhận"
        value={sdtNguoiNhan}
        onChange={e => setSdtNguoiNhan(e.target.value)}
        required
      />

      <textarea
        placeholder="Địa chỉ chi tiết"
        value={diaChiChiTiet}
        onChange={e => setDiaChiChiTiet(e.target.value)}
        required
      />

      <button type="submit">
        + Thêm địa chỉ
      </button>
    </form>
  </div>
)}

{taiKhoan?.vaiTro === 'KhachHang' && (
  <div className="profile-address-list">
    <h3>Địa chỉ đã lưu</h3>

    {danhSachDiaChi.length === 0 ? (
      <p>Bạn chưa có địa chỉ giao hàng nào.</p>
    ) : (
      danhSachDiaChi.map(dc => (
        <div className="profile-address-item" key={dc.maDiaChi}>
          <div>
            <strong>{dc.hoTenNguoiNhan}</strong>
            <p>{dc.sdtNguoiNhan}</p>
            <p>{dc.diaChiChiTiet}</p>

            {dc.laMacDinh && (
              <span className="address-default">
                Địa chỉ mặc định
              </span>
            )}
          </div>

          {!dc.laMacDinh && (
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await fetch(
                    `${DIA_CHI_API}/mac-dinh/${dc.maDiaChi}`,
                    { method: 'PUT' }
                  )

                  if (!res.ok) {
                    throw new Error('Không thể đặt địa chỉ mặc định.')
                  }

                  await taiDanhSachDiaChi(maKh)
                  alert('Đã đặt địa chỉ mặc định!')
                } catch (err) {
                  alert(err.message)
                }
              }}
            >
              Đặt mặc định
            </button>
          )}
        </div>
      ))
    )}
  </div>
)}

        <div className="profile-password">
          <h2>Đổi mật khẩu</h2>

          <form onSubmit={doiMatKhau}>
            <input
              type="password"
              placeholder="Mật khẩu hiện tại"
              value={matKhauCu}
              onChange={e => setMatKhauCu(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Mật khẩu mới"
              value={matKhauMoi}
              onChange={e => setMatKhauMoi(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Xác nhận mật khẩu mới"
              value={xacNhanMatKhau}
              onChange={e => setXacNhanMatKhau(e.target.value)}
              required
            />

            <button type="submit">
              Cập nhật mật khẩu
            </button>
          </form>

          {message && <p className="profile-success">{message}</p>}
          {error && <p className="profile-error">{error}</p>}
        </div>

      </div>
    </div>
  )
}
