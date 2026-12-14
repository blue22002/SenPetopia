
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  layDanhSachTinh,
  layDanhSachPhuongXa
} from './diachi'

// API
const API_URL = 'https://senpetopia-api.onrender.com/api/TaiKhoan'
const DIA_CHI_API = 'https://senpetopia-api.onrender.com/api/DiaChiGiaoHang'
const KHACH_HANG_API = 'https://senpetopia-api.onrender.com/api/KhachHang'

//const API_URL = 'http://localhost:5181/api/TaiKhoan'
//const DIA_CHI_API = 'http://localhost:5181/api/DiaChiGiaoHang'
//const KHACH_HANG_API = 'http://localhost:5181/api/KhachHang'

// Chuẩn hóa tìm kiếm không dấu
const boDau = (chuoi = '') =>
  chuoi
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()

export default function ThongTinCaNhan() {
  const navigate = useNavigate()

  const taiKhoan = JSON.parse(
    localStorage.getItem('taiKhoan') || 'null'
  )

  const [thongTin, setThongTin] = useState(null)

  // Đổi mật khẩu
  const [matKhauCu, setMatKhauCu] = useState('')
  const [matKhauMoi, setMatKhauMoi] = useState('')
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('')

  // Trạng thái chung
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Địa chỉ giao hàng
  const [maKh, setMaKh] = useState('')
  const [danhSachDiaChi, setDanhSachDiaChi] = useState([])

  const [hoTenNguoiNhan, setHoTenNguoiNhan] = useState('')
  const [sdtNguoiNhan, setSdtNguoiNhan] = useState('')
  const [tinhThanh, setTinhThanh] = useState('')
  const [phuongXa, setPhuongXa] = useState('')
  const [diaChiChiTiet, setDiaChiChiTiet] = useState('')

  const [maDiaChiDangSua, setMaDiaChiDangSua] = useState(null)

  // Danh sách tỉnh và phường xã
  const [danhSachTinh, setDanhSachTinh] = useState([])
  const [danhSachPhuongXa, setDanhSachPhuongXa] = useState([])

  const [tuKhoaTinh, setTuKhoaTinh] = useState('')
  const [tuKhoaPhuongXa, setTuKhoaPhuongXa] = useState('')

  const [hienDanhSachTinh, setHienDanhSachTinh] = useState(false)
  const [hienDanhSachPhuongXa, setHienDanhSachPhuongXa] = useState(false)

  const [dangTaiTinh, setDangTaiTinh] = useState(false)
  const [dangTaiPhuongXa, setDangTaiPhuongXa] = useState(false)

  // Tải danh sách tỉnh/thành phố
  useEffect(() => {
    const taiTinh = async () => {
      try {
        setDangTaiTinh(true)
        const data = await layDanhSachTinh()
        setDanhSachTinh(data || [])
      } catch (err) {
        console.error('Lỗi tải tỉnh/thành phố:', err)
      } finally {
        setDangTaiTinh(false)
      }
    }

    taiTinh()
  }, [])

  // Tải phường/xã theo tỉnh được chọn
  useEffect(() => {
    if (!tinhThanh || danhSachTinh.length === 0) {
      setDanhSachPhuongXa([])
      return
    }

    const tinhDuocChon = danhSachTinh.find(
      item => item.ten === tinhThanh
    )

    if (!tinhDuocChon) {
      setDanhSachPhuongXa([])
      return
    }

    let huyYeuCau = false

    const taiPhuongXa = async () => {
      try {
        setDangTaiPhuongXa(true)

        const slug = new URL(tinhDuocChon.url)
          .pathname
          .split('/')
          .filter(Boolean)
          .pop()

        const data = await layDanhSachPhuongXa(slug)

        if (!huyYeuCau) {
          setDanhSachPhuongXa(data || [])
        }
      } catch (err) {
        console.error('Lỗi tải phường/xã:', err)
        if (!huyYeuCau) {
          setDanhSachPhuongXa([])
        }
      } finally {
        if (!huyYeuCau) {
          setDangTaiPhuongXa(false)
        }
      }
    }

    taiPhuongXa()

    return () => {
      huyYeuCau = true
    }
  }, [tinhThanh, danhSachTinh])

  // Tải danh sách địa chỉ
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

  // Xóa dữ liệu trên form
  const lamMoiFormDiaChi = () => {
    setMaDiaChiDangSua(null)
    setHoTenNguoiNhan('')
    setSdtNguoiNhan('')
    setTinhThanh('')
    setPhuongXa('')
    setDiaChiChiTiet('')
    setTuKhoaTinh('')
    setTuKhoaPhuongXa('')
    setDanhSachPhuongXa([])
    setHienDanhSachTinh(false)
    setHienDanhSachPhuongXa(false)
  }

  // Chọn tỉnh
  const chonTinh = (tinh) => {
    setTinhThanh(tinh.ten)
    setPhuongXa('')
    setTuKhoaTinh('')
    setTuKhoaPhuongXa('')
    setDanhSachPhuongXa([])
    setHienDanhSachTinh(false)
    setHienDanhSachPhuongXa(false)
  }

  // Chọn phường/xã
  const chonPhuongXa = (xa) => {
    setPhuongXa(xa.ten)
    setTuKhoaPhuongXa('')
    setHienDanhSachPhuongXa(false)
  }

  // Tìm kiếm tỉnh
  const tinhDaLoc = danhSachTinh.filter(item =>
    boDau(item.ten).includes(boDau(tuKhoaTinh))
  )

  // Tìm kiếm phường/xã
  const phuongXaDaLoc = danhSachPhuongXa.filter(item =>
    boDau(item.ten).includes(boDau(tuKhoaPhuongXa))
  )

  // Thêm địa chỉ
  const themDiaChi = async (e) => {
    e.preventDefault()

    if (!tinhThanh || !phuongXa) {
      alert('Vui lòng chọn tỉnh/thành phố và phường/xã.')
      return
    }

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
          tinhThanh,
          phuongXa,
          diaChiChiTiet,
          laMacDinh: danhSachDiaChi.length === 0
        })
      })

      if (!res.ok) {
        throw new Error('Thêm địa chỉ thất bại.')
      }

      alert('Thêm địa chỉ thành công!')

      lamMoiFormDiaChi()
      await taiDanhSachDiaChi(maKh)
    } catch (err) {
      alert(err.message)
    }
  }

  // Sửa địa chỉ
  const suaDiaChi = async (e) => {
    e.preventDefault()

    if (!tinhThanh || !phuongXa) {
      alert('Vui lòng chọn tỉnh/thành phố và phường/xã.')
      return
    }

    try {
      const res = await fetch(
        `${DIA_CHI_API}/${maDiaChiDangSua}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            maKh,
            hoTenNguoiNhan,
            sdtNguoiNhan,
            tinhThanh,
            phuongXa,
            diaChiChiTiet
          })
        }
      )

      if (!res.ok) {
        throw new Error('Cập nhật địa chỉ thất bại.')
      }

      alert('Cập nhật địa chỉ thành công!')

      lamMoiFormDiaChi()
      await taiDanhSachDiaChi(maKh)
    } catch (err) {
      alert(err.message)
    }
  }

  // Chọn địa chỉ cần sửa
  const chonDiaChiDeSua = (dc) => {
    setMaDiaChiDangSua(dc.maDiaChi)
    setHoTenNguoiNhan(dc.hoTenNguoiNhan || '')
    setSdtNguoiNhan(dc.sdtNguoiNhan || '')
    setTinhThanh(dc.tinhThanh || '')
    setPhuongXa(dc.phuongXa || '')
    setDiaChiChiTiet(dc.diaChiChiTiet || '')

    setTuKhoaTinh('')
    setTuKhoaPhuongXa('')
    setHienDanhSachTinh(false)
    setHienDanhSachPhuongXa(false)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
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
        {
          method: 'DELETE'
        }
      )

      if (!res.ok) {
        throw new Error('Xóa địa chỉ thất bại.')
      }

      if (maDiaChiDangSua === maDiaChi) {
        lamMoiFormDiaChi()
      }

      await taiDanhSachDiaChi(maKh)

      alert('Xóa địa chỉ thành công!')
    } catch (err) {
      alert(err.message)
    }
  }

  // Đặt địa chỉ mặc định
  const datMacDinh = async (maDiaChi) => {
    try {
      const res = await fetch(
        `${DIA_CHI_API}/mac-dinh/${maDiaChi}`,
        {
          method: 'PUT'
        }
      )

      if (!res.ok) {
        throw new Error('Không thể đặt địa chỉ mặc định.')
      }

      await taiDanhSachDiaChi(maKh)

      alert('Đã đặt địa chỉ mặc định!')
    } catch (err) {
      alert(err.message)
    }
  }

  // Tải thông tin tài khoản và địa chỉ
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

        if (!res.ok) {
          throw new Error('Không thể tải thông tin tài khoản.')
        }

        const data = await res.json()
        setThongTin(data)

        if (taiKhoan.vaiTro === 'KhachHang') {
          const resKh = await fetch(
            `${KHACH_HANG_API}/theo-tai-khoan/${taiKhoan.maTk}`
          )

          if (!resKh.ok) {
            throw new Error('Không tìm thấy thông tin khách hàng.')
          }

          const dataKh = await resKh.json()

          setMaKh(dataKh.maKh)

          await taiDanhSachDiaChi(dataKh.maKh)
        }
      } catch (err) {
        setError(
          err.message || 'Không thể tải thông tin tài khoản.'
        )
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
        throw new Error(
          data.message || 'Đổi mật khẩu thất bại.'
        )
      }

      setMessage(
        data.message || 'Đổi mật khẩu thành công!'
      )

      setMatKhauCu('')
      setMatKhauMoi('')
      setXacNhanMatKhau('')
    } catch (err) {
      setError(
        err.message || 'Không thể kết nối đến máy chủ.'
      )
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

        {error && (
          <p className="profile-error">{error}</p>
        )}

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

        {/* QUẢN LÝ ĐỊA CHỈ */}
        {taiKhoan?.vaiTro === 'KhachHang' && (
          <>
            <div className="profile-address">
              <h2>Địa chỉ nhận hàng</h2>
              <p>Nơi nhận hàng của bạn</p>

              <form
                onSubmit={
                  maDiaChiDangSua
                    ? suaDiaChi
                    : themDiaChi
                }
              >
                <input
                  type="text"
                  placeholder="Họ tên người nhận"
                  value={hoTenNguoiNhan}
                  onChange={e =>
                    setHoTenNguoiNhan(e.target.value)
                  }
                  required
                />

                <input
                  type="tel"
                  placeholder="Số điện thoại người nhận"
                  value={sdtNguoiNhan}
                  onChange={e =>
                    setSdtNguoiNhan(e.target.value)
                  }
                  required
                />

                {/* TỈNH / THÀNH PHỐ */}
                <div style={{ position: 'relative', marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Tìm tỉnh/thành phố..."
                    value={
                      hienDanhSachTinh
                        ? tuKhoaTinh
                        : tinhThanh
                    }
                    onFocus={() => {
                      setTuKhoaTinh('')
                      setHienDanhSachTinh(true)
                      setHienDanhSachPhuongXa(false)
                    }}
                    onChange={e => {
                      setTuKhoaTinh(e.target.value)
                      setTinhThanh('')
                      setPhuongXa('')
                      setDanhSachPhuongXa([])
                      setHienDanhSachTinh(true)
                    }}
                    required
                    autoComplete="off"
                  />

                  {hienDanhSachTinh && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        maxHeight: 220,
                        overflowY: 'auto',
                        background: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: 6,
                        zIndex: 1000
                      }}
                    >
                      {dangTaiTinh ? (
                        <p style={{ padding: 10 }}>Đang tải tỉnh/thành phố...</p>
                      ) : tinhDaLoc.length > 0 ? (
                        tinhDaLoc.map(item => (
                          <div
                            key={item.ma_tinh}
                            onClick={() => chonTinh(item)}
                            style={{
                              padding: 10,
                              cursor: 'pointer'
                            }}
                          >
                            {item.ten}
                          </div>
                        ))
                      ) : (
                        <p style={{ padding: 10 }}>Không tìm thấy tỉnh/thành phố.</p>
                      )}
                    </div>
                  )}
                </div>

                {/* PHƯỜNG / XÃ */}
                <div style={{ position: 'relative', marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder={
                      tinhThanh
                        ? 'Tìm phường/xã...'
                        : 'Vui lòng chọn tỉnh/thành phố trước'
                    }
                    value={
                      hienDanhSachPhuongXa
                        ? tuKhoaPhuongXa
                        : phuongXa
                    }
                    disabled={!tinhThanh}
                    onFocus={() => {
                      setTuKhoaPhuongXa('')
                      setHienDanhSachPhuongXa(true)
                      setHienDanhSachTinh(false)
                    }}
                    onChange={e => {
                      setTuKhoaPhuongXa(e.target.value)
                      setPhuongXa('')
                      setHienDanhSachPhuongXa(true)
                    }}
                    required
                    autoComplete="off"
                  />

                  {hienDanhSachPhuongXa && tinhThanh && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        maxHeight: 220,
                        overflowY: 'auto',
                        background: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: 6,
                        zIndex: 1000
                      }}
                    >
                      {dangTaiPhuongXa ? (
                        <p style={{ padding: 10 }}>Đang tải phường/xã...</p>
                      ) : phuongXaDaLoc.length > 0 ? (
                        phuongXaDaLoc.map(item => (
                          <div
                            key={item.ma_xa}
                            onClick={() => chonPhuongXa(item)}
                            style={{
                              padding: 10,
                              cursor: 'pointer'
                            }}
                          >
                            {item.ten}
                          </div>
                        ))
                      ) : (
                        <p style={{ padding: 10 }}>Không tìm thấy phường/xã.</p>
                      )}
                    </div>
                  )}
                </div>

                <textarea
                  placeholder="Địa chỉ chi tiết"
                  value={diaChiChiTiet}
                  onChange={e =>
                    setDiaChiChiTiet(e.target.value)
                  }
                  required
                />

                <button type="submit">
                  {maDiaChiDangSua
                    ? 'Cập nhật địa chỉ'
                    : '+ Thêm địa chỉ'}
                </button>

                {maDiaChiDangSua && (
                  <button
                    type="button"
                    onClick={lamMoiFormDiaChi}
                  >
                    Hủy sửa
                  </button>
                )}
              </form>
            </div>

            {/* DANH SÁCH ĐỊA CHỈ */}
            <div className="profile-address-list">
              <h3>Địa chỉ đã lưu</h3>

              {danhSachDiaChi.length === 0 ? (
                <p>
                  Bạn chưa có địa chỉ giao hàng nào.
                </p>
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
                        {[dc.diaChiChiTiet, dc.phuongXa, dc.tinhThanh]
                          .filter(Boolean)
                          .join(', ')}
                      </p>

                      {dc.laMacDinh && (
                        <span className="address-default">
                          Địa chỉ mặc định
                        </span>
                      )}
                    </div>

                    <div className="profile-address-actions">
                      {!dc.laMacDinh && (
                        <button
                          type="button"
                          onClick={() =>
                            datMacDinh(dc.maDiaChi)
                          }
                        >
                          Đặt mặc định
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          chonDiaChiDeSua(dc)
                        }
                      >
                        Sửa địa chỉ
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          xoaDiaChi(dc.maDiaChi)
                        }
                      >
                        Xóa địa chỉ
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* ĐỔI MẬT KHẨU */}
        <div className="profile-password">
          <h2>Đổi mật khẩu</h2>

          <form onSubmit={doiMatKhau}>
            <input
              type="password"
              placeholder="Mật khẩu hiện tại"
              value={matKhauCu}
              onChange={e =>
                setMatKhauCu(e.target.value)
              }
              required
            />

            <input
              type="password"
              placeholder="Mật khẩu mới"
              value={matKhauMoi}
              onChange={e =>
                setMatKhauMoi(e.target.value)
              }
              required
            />

            <input
              type="password"
              placeholder="Xác nhận mật khẩu mới"
              value={xacNhanMatKhau}
              onChange={e =>
                setXacNhanMatKhau(e.target.value)
              }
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
