
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { layDanhSachTinh, layDanhSachPhuongXa } from './data/diachi'

const API_URL = 'https://senpetopia-api.onrender.com/api/TaiKhoan'
const DIA_CHI_API = 'https://senpetopia-api.onrender.com/api/DiaChiGiaoHang'

// const API_URL = 'http://localhost:5181/api/TaiKhoan'
// const DIA_CHI_API = 'http://localhost:5181/api/DiaChiGiaoHang'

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

  const [danhSachTinh, setDanhSachTinh] = useState([])
  const [danhSachPhuongXa, setDanhSachPhuongXa] = useState([])
  const [tinhDuocChon, setTinhDuocChon] = useState('')
  const [phuongXaDuocChon, setPhuongXaDuocChon] = useState('')

  const [hienFormDiaChi, setHienFormDiaChi] = useState(false)

  // Tải danh sách địa chỉ đã lưu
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

  // Tải danh sách tỉnh / thành phố
  useEffect(() => {
    const taiTinh = async () => {
      try {
        const data = await layDanhSachTinh()
        setDanhSachTinh(data)
      } catch (err) {
        console.error('Lỗi tải tỉnh/thành phố:', err)
      }
    }

    taiTinh()
  }, [])

  // Chọn tỉnh / thành phố và tải phường/xã
  const chonTinh = async (maTinh) => {
    const tinh = danhSachTinh.find(
      item => item.ma_tinh === maTinh
    )

    if (!tinh) return

    setTinhDuocChon(maTinh)
    setPhuongXaDuocChon('')
    setDanhSachPhuongXa([])

    try {
      const slugTinh = new URL(tinh.url)
        .pathname
        .split('/')
        .filter(Boolean)
        .pop()

      const data = await layDanhSachPhuongXa(slugTinh)
      setDanhSachPhuongXa(data)
    } catch (err) {
      console.error('Lỗi tải phường/xã:', err)
      alert(err.message)
    }
  }

  // Thêm địa chỉ mới
  const themDiaChi = async (e) => {
    e.preventDefault()

    try {
      const tinh = danhSachTinh.find(
        item => item.ma_tinh === tinhDuocChon
      )

      const phuongXa = danhSachPhuongXa.find(
        item => item.ten === phuongXaDuocChon
      )

      if (!tinh || !phuongXa) {
        alert('Vui lòng chọn đầy đủ tỉnh/thành phố và phường/xã.')
        return
      }

      const res = await fetch(DIA_CHI_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          maKh,
          hoTenNguoiNhan,
          sdtNguoiNhan,
          tinhThanh: tinh.ten,
          phuongXa: phuongXa.ten,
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
      setTinhDuocChon('')
      setPhuongXaDuocChon('')
      setDanhSachPhuongXa([])
      setHienFormDiaChi(false)

      await taiDanhSachDiaChi(maKh)
    } catch (err) {
      alert(err.message)
    }
  }

  // Xóa địa chỉ
  const xoaDiaChi = async (maDiaChi) => {
    const xacNhan = window.confirm(
      'Bạn có chắc chắn muốn xóa địa chỉ này không?'
    )

    if (!xacNhan) return

    try {
      const res = await fetch(
        `${DIA_CHI_API}/${maDiaChi}`,
        { method: 'DELETE' }
      )

      if (!res.ok) {
        throw new Error('Xóa địa chỉ thất bại.')
      }

      await taiDanhSachDiaChi(maKh)
      alert('Xóa địa chỉ thành công!')
    } catch (err) {
      alert(err.message)
    }
  }

  // Tải thông tin tài khoản và khách hàng
  useEffect(() => {
    const khoiTao = async () => {
      if (!taiKhoan) {
        navigate('/dang-nhap')
        return
      }

      try {
        const res = await fetch(
          `${API_URL}/thong-tin/${taiKhoan.maTk}`
        )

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

  // Đổi mật khẩu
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

        {/* THÔNG TIN TÀI KHOẢN */}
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

        {/* ĐỊA CHỈ GIAO HÀNG */}
        {taiKhoan?.vaiTro === 'KhachHang' && (
          <div className="profile-address">
            <h2>Địa chỉ giao hàng</h2>
            <p>Quản lý địa chỉ nhận hàng của bạn</p>

            {!hienFormDiaChi ? (
              <button
                type="button"
                onClick={() => setHienFormDiaChi(true)}
              >
                + Thêm địa chỉ mới
              </button>
            ) : (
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

                {/* TỈNH / THÀNH PHỐ */}
                <select
                  value={tinhDuocChon}
                  onChange={e => chonTinh(e.target.value)}
                  required
                >
                  <option value="">
                    Chọn Tỉnh / Thành phố
                  </option>

                  {danhSachTinh.map((tinh) => (
                    <option
                      key={tinh.ma_tinh}
                      value={tinh.ma_tinh}
                    >
                      {tinh.ten}
                    </option>
                  ))}
                </select>

                {/* PHƯỜNG / XÃ */}
                <select
                  value={phuongXaDuocChon}
                  onChange={e => setPhuongXaDuocChon(e.target.value)}
                  required
                  disabled={!tinhDuocChon}
                >
                  <option value="">
                    Chọn Phường / Xã
                  </option>

                  {danhSachPhuongXa.map((xa) => (
                    <option
                      key={xa.ma_xa}
                      value={xa.ten}
                    >
                      {xa.ten}
                    </option>
                  ))}
                </select>

                {/* SỐ NHÀ / TÊN ĐƯỜNG */}
                <input
                  type="text"
                  placeholder="Số nhà, tên đường..."
                  value={diaChiChiTiet}
                  onChange={e => setDiaChiChiTiet(e.target.value)}
                  required
                />

                <button type="submit">
                  Lưu địa chỉ
                </button>

                <button
                  type="button"
                  onClick={() => setHienFormDiaChi(false)}
                >
                  Hủy
                </button>

              </form>
            )}
          </div>
        )}

        {/* DANH SÁCH ĐỊA CHỈ ĐÃ LƯU */}
        {taiKhoan?.vaiTro === 'KhachHang' && (
          <div className="profile-address-list">
            <h3>Địa chỉ đã lưu</h3>

            {danhSachDiaChi.length === 0 ? (
              <p>Bạn chưa có địa chỉ giao hàng nào.</p>
            ) : (
              danhSachDiaChi.map(dc => (
                <div
                  className="profile-address-item"
                  key={dc.maDiaChi}
                >
                  <div>
                    <strong>{dc.hoTenNguoiNhan}</strong>
                    <p>{dc.sdtNguoiNhan}</p>

                    <p>
                      {dc.diaChiChiTiet}
                      {dc.phuongXa && `, ${dc.phuongXa}`}
                      {dc.tinhThanh && `, ${dc.tinhThanh}`}
                    </p>

                    {dc.laMacDinh && (
                      <span className="address-default">
                        Địa chỉ mặc định
                      </span>
                    )}
                  </div>

                  <div>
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
                              throw new Error(
                                'Không thể đặt địa chỉ mặc định.'
                              )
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

                    <button
                      type="button"
                      onClick={() => xoaDiaChi(dc.maDiaChi)}
                    >
                      Xóa địa chỉ
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ĐỔI MẬT KHẨU */}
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

          {message && (
            <p className="profile-success">{message}</p>
          )}

          {error && (
            <p className="profile-error">{error}</p>
          )}
        </div>

      </div>
    </div>
  )
}
