
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  layDanhSachTinh,
  layDanhSachPhuongXa
} from './data/diachi'
import './App.css'

const DIA_CHI_SHOP =
  'Số 21 Đường Nguyễn Văn Tạo, Nhà Bè, Hiệp Phước, Thành phố Hồ Chí Minh'

//const KHACH_HANG_API = 'http://localhost:5181/api/KhachHang'
//const DIA_CHI_API = 'http://localhost:5181/api/DiaChiGiaoHang'
//const DON_HANG_API = 'http://localhost:5181/api/DonHang'
//const SAN_PHAM_API = 'http://localhost:5181/api/SanPham'

const KHACH_HANG_API = 'https://senpetopia-api.onrender.com/api/KhachHang'
const DIA_CHI_API = 'https://senpetopia-api.onrender.com/api/DiaChiGiaoHang'
const DON_HANG_API = 'https://senpetopia-api.onrender.com/api/DonHang'
const SAN_PHAM_API = 'https://senpetopia-api.onrender.com/api/SanPham'

// Bỏ dấu tiếng Việt để tìm kiếm
const boDau = (chuoi = '') =>
  chuoi
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()

export default function ThanhToan() {
  const navigate = useNavigate()

  const gioHang = JSON.parse(
    localStorage.getItem('gioHangThanhToan') || '[]'
  )

  const [tinhThanh, setTinhThanh] = useState('')
  const [phuongXa, setPhuongXa] = useState('')

  const [danhSachTinh, setDanhSachTinh] = useState([])
  const [danhSachPhuongXa, setDanhSachPhuongXa] = useState([])

  const [tuKhoaTinh, setTuKhoaTinh] = useState('')
  const [tuKhoaPhuongXa, setTuKhoaPhuongXa] = useState('')

  const [hienDanhSachTinh, setHienDanhSachTinh] = useState(false)
  const [hienDanhSachPhuongXa, setHienDanhSachPhuongXa] = useState(false)

  const [dangTaiTinh, setDangTaiTinh] = useState(false)
  const [dangTaiPhuongXa, setDangTaiPhuongXa] = useState(false)

  const [vanChuyen, setVanChuyen] = useState('tieuChuan')
  const [thanhToan, setThanhToan] = useState('COD')

  const [maKh, setMaKh] = useState('')
  const [danhSachDiaChi, setDanhSachDiaChi] = useState([])
  const [diaChiDangChon, setDiaChiDangChon] = useState('')
  const [nhapDiaChiMoi, setNhapDiaChiMoi] = useState(false)

  const [hoTen, setHoTen] = useState('')
  const [soDienThoai, setSoDienThoai] = useState('')
  const [diaChiChiTiet, setDiaChiChiTiet] = useState('')
  const [ghiChu, setGhiChu] = useState('')

  const [loadingDiaChi, setLoadingDiaChi] = useState(true)
  const [dangDatHang, setDangDatHang] = useState(false)
  const [daBaoChuyenKhoan, setDaBaoChuyenKhoan] = useState(false)

  // Thông tin thông báo đặt hàng thành công
  const [thongBaoDatHang, setThongBaoDatHang] = useState(null)






//Lấy danh sách ảnh sản phẩm
  const [danhSachSanPham, setDanhSachSanPham] = useState([])
    useEffect(() => {
      fetch(SAN_PHAM_API)
        .then(res => {
          if (!res.ok) throw new Error('Không thể tải sản phẩm')
          return res.json()
        })
        .then(data => setDanhSachSanPham(data))
        .catch(error => console.error('Lỗi tải ảnh sản phẩm:', error))
    }, [])
  // Tải danh sách tỉnh/thành phố
  useEffect(() => {
    const taiTinh = async () => {
      try {
        setDangTaiTinh(true)
        const data = await layDanhSachTinh()
        setDanhSachTinh(data)
      } catch (error) {
        console.error('Lỗi tải tỉnh/thành phố:', error)
      } finally {
        setDangTaiTinh(false)
      }
    }

    taiTinh()
  }, [])

  // Khi chọn tỉnh, tải danh sách phường/xã
  useEffect(() => {
    const taiPhuongXa = async () => {
      const tinhDuocChon = danhSachTinh.find(
        (item) => item.ten === tinhThanh
      )

      if (!tinhDuocChon) {
        setDanhSachPhuongXa([])
        return
      }

      try {
        setDangTaiPhuongXa(true)

        const slugTinh = new URL(tinhDuocChon.url)
          .pathname
          .split('/')
          .filter(Boolean)
          .pop()

        const data = await layDanhSachPhuongXa(slugTinh)
        setDanhSachPhuongXa(data)
      } catch (error) {
        console.error('Lỗi tải phường/xã:', error)
        setDanhSachPhuongXa([])
      } finally {
        setDangTaiPhuongXa(false)
      }
    }

    if (tinhThanh && danhSachTinh.length > 0) {
      taiPhuongXa()
    }
  }, [tinhThanh, danhSachTinh])

  // Lấy khách hàng và danh sách địa chỉ
  useEffect(() => {
    const taiDiaChi = async () => {
      try {
        const taiKhoan = JSON.parse(
          localStorage.getItem('taiKhoan') || 'null'
        )

        if (!taiKhoan || !taiKhoan.maTk) {
          alert('Vui lòng đăng nhập tài khoản khách hàng.')
          navigate('/dang-nhap')
          return
        }

        const khResponse = await fetch(
          `${KHACH_HANG_API}/theo-tai-khoan/${taiKhoan.maTk}`
        )

        if (!khResponse.ok) {
          throw new Error('Không lấy được thông tin khách hàng.')
        }

        const khachHang = await khResponse.json()
        const maKhachHang = khachHang.maKh

        if (!maKhachHang) {
          throw new Error('Không tìm thấy mã khách hàng.')
        }

        setMaKh(maKhachHang)

        const diaChiResponse = await fetch(
          `${DIA_CHI_API}/khach-hang/${maKhachHang}`
        )

        if (!diaChiResponse.ok) {
          throw new Error('Không lấy được danh sách địa chỉ.')
        }

        const danhSach = await diaChiResponse.json()
        setDanhSachDiaChi(danhSach)

        const macDinh = danhSach.find(
          (item) => item.laMacDinh === true
        )

        if (macDinh) {
          setDiaChiDangChon(macDinh.maDiaChi)
          setHoTen(macDinh.hoTenNguoiNhan || '')
          setSoDienThoai(macDinh.sdtNguoiNhan || '')
          setTinhThanh(macDinh.tinhThanh || '')
          setPhuongXa(macDinh.phuongXa || '')
          setDiaChiChiTiet(macDinh.diaChiChiTiet || '')
        } else {
          setNhapDiaChiMoi(true)
        }
      } catch (error) {
        console.error(error)
        alert(error.message)
      } finally {
        setLoadingDiaChi(false)
      }
    }

    taiDiaChi()
  }, [navigate])

  // Chọn địa chỉ đã lưu
  const chonDiaChi = (maDiaChi) => {
    const diaChi = danhSachDiaChi.find(
      (item) => item.maDiaChi === maDiaChi
    )

    if (!diaChi) return

    setDiaChiDangChon(maDiaChi)
    setNhapDiaChiMoi(false)

    setHoTen(diaChi.hoTenNguoiNhan || '')
    setSoDienThoai(diaChi.sdtNguoiNhan || '')
    setTinhThanh(diaChi.tinhThanh || '')
    setPhuongXa(diaChi.phuongXa || '')
    setDiaChiChiTiet(diaChi.diaChiChiTiet || '')

    setTuKhoaTinh('')
    setTuKhoaPhuongXa('')
    setHienDanhSachTinh(false)
    setHienDanhSachPhuongXa(false)
  }

  // Nhập địa chỉ mới
  const batDauNhapDiaChiMoi = () => {
    setNhapDiaChiMoi(true)
    setDiaChiDangChon('')

    setHoTen('')
    setSoDienThoai('')
    setTinhThanh('')
    setPhuongXa('')
    setDiaChiChiTiet('')

    setTuKhoaTinh('')
    setTuKhoaPhuongXa('')
    setDanhSachPhuongXa([])
  }

  // Chọn tỉnh/thành phố
  const chonTinh = (tinh) => {
    setTinhThanh(tinh.ten)
    setTuKhoaTinh('')
    setPhuongXa('')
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

  // Lọc tỉnh/thành phố
  const tinhDuocLoc = danhSachTinh.filter((item) =>
    boDau(item.ten).includes(boDau(tuKhoaTinh))
  )

  // Lọc phường/xã
  const phuongXaDuocLoc = danhSachPhuongXa.filter((item) =>
    boDau(item.ten).includes(boDau(tuKhoaPhuongXa))
  )

  // Kiểm tra cùng thành phố với shop
  const cungThanhPho =
    boDau(tinhThanh).includes('ho chi minh')

  // Tính phí giao hàng
  const phiGiaoHang =
    cungThanhPho && vanChuyen === 'tieuChuan'
      ? 0
      : vanChuyen === 'tieuChuan'
        ? 30000
        : vanChuyen === 'nhanh'
          ? 50000
          : 80000

  // Tính tổng tiền sản phẩm
  const tongTien = gioHang.reduce(
    (sum, item) => sum + Number(item.thanhTien || 0),
    0
  )

  const tongThanhToan = tongTien + phiGiaoHang

  const money = (n) =>
    Number(n).toLocaleString('vi-VN') + '₫'

  // Nội dung chuyển khoản: họ tên + số điện thoại
  const noiDungChuyenKhoan =
    `${hoTen.trim()} ${soDienThoai.trim()}`.trim()

  // Báo đã chuyển khoản
  const baoDaChuyenKhoan = () => {
    if (!hoTen.trim() || !soDienThoai.trim()) {
      alert('Vui lòng nhập họ tên và số điện thoại người nhận.')
      return
    }

    setDaBaoChuyenKhoan(true)
    alert('Đã ghi nhận bạn báo đã chuyển khoản. Vui lòng nhấn Đặt hàng để hoàn tất.')
  }

  // Xử lý đặt hàng
  const datHang = async () => {
    if (dangDatHang) return

    if (!maKh) {
      alert('Không tìm thấy thông tin khách hàng.')
      return
    }

    if (gioHang.length === 0) {
      alert('Giỏ hàng đang trống.')
      return
    }
console.log('Thông tin nhận hàng:', {
  hoTen,
  soDienThoai,
  tinhThanh,
  phuongXa,
  diaChiChiTiet
})
    if (
      !hoTen.trim() ||
      !soDienThoai.trim() ||
      !tinhThanh.trim() ||
      !phuongXa.trim() ||
      !diaChiChiTiet.trim()
    ) {
      alert('Vui lòng nhập đầy đủ 5 thông tin nhận hàng.')
      return
    }

    if (
      thanhToan === 'ChuyenKhoan' &&
      !daBaoChuyenKhoan
    ) {
      alert('Vui lòng nhấn "Đã chuyển khoản" trước khi đặt hàng.')
      return
    }

    const diaChiGiaoHang =
      `Người nhận: ${hoTen.trim()}\n` +
      `Số điện thoại: ${soDienThoai.trim()}\n` +
      `Địa chỉ: ${diaChiChiTiet.trim()}, ${phuongXa}, ${tinhThanh}`

    const duLieuDatHang = {
      maKh: maKh,
      diaChiGiaoHang: diaChiGiaoHang,
      phiGiaoHang: phiGiaoHang,
      phuongThuc: thanhToan,
      ghiChu: ghiChu.trim(),
      daBaoChuyenKhoan:
        thanhToan === 'ChuyenKhoan' && daBaoChuyenKhoan
    }

    try {
      setDangDatHang(true)

      const response = await fetch(
        `${DON_HANG_API}/dat-hang`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(duLieuDatHang)
        }
      )

      const ketQua = await response.json()

      if (!response.ok) {
        throw new Error(
          ketQua.message || 'Đặt hàng thất bại.'
        )
      }

      localStorage.removeItem('gioHangThanhToan')

      // Hiển thị thông báo đặt hàng thành công
      setThongBaoDatHang({
        maDh: ketQua.maDh,
        tongTienHang: ketQua.tongTienHang,
        phiGiaoHang: ketQua.phiGiaoHang,
        tongThanhToan: ketQua.tongThanhToan,
        trangThaiThanhToan:
          ketQua.trangThaiThanhToan === 'DaBaoChuyenKhoan'
            ? 'Đã báo chuyển khoản'
            : 'Chờ thanh toán'
      })
    } catch (error) {
      console.error('Lỗi đặt hàng:', error)
      alert(error.message || 'Không thể kết nối API đặt hàng.')
    } finally {
      setDangDatHang(false)
    }
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">

        <button
          className="checkout-back"
          onClick={() => navigate('/gio-hang')}
        >
          ← Quay lại giỏ hàng
        </button>

        <h1>Thanh toán đơn hàng</h1>

        <div className="checkout-content">

          {/* THÔNG TIN NHẬN HÀNG */}
          <section className="checkout-info">

            <h2>Thông tin nhận hàng</h2>

            <h3>Địa chỉ gửi hàng của SenPetopia</h3>

            <p>{DIA_CHI_SHOP}</p>

            <h3>Thông tin người nhận</h3>

            {loadingDiaChi ? (
              <p>Đang tải địa chỉ nhận hàng...</p>
            ) : (
              <>
                {danhSachDiaChi.length > 0 && (
                  <>
                    <h3>Chọn địa chỉ đã lưu</h3>

                    {danhSachDiaChi.map((item) => (
                      <label
                        key={item.maDiaChi}
                        style={{
                          display: 'block',
                          marginBottom: '10px'
                        }}
                      >
                        <input
                          type="radio"
                          name="diaChi"
                          checked={
                            !nhapDiaChiMoi &&
                            diaChiDangChon === item.maDiaChi
                          }
                          onChange={() =>
                            chonDiaChi(item.maDiaChi)
                          }
                        />

                        {' '}
                        {item.hoTenNguoiNhan} - {item.sdtNguoiNhan}
                        {' '}
                        {item.diaChiChiTiet}

                        {item.laMacDinh && ' (Mặc định)'}
                      </label>
                    ))}
                  </>
                )}

                <button
                  type="button"
                  onClick={batDauNhapDiaChiMoi}
                >
                  + Nhập địa chỉ khác
                </button>

                <input
                  type="text"
                  placeholder="Họ và tên người nhận"
                  value={hoTen}
                  onChange={(e) => {
                    setHoTen(e.target.value)
                    setDaBaoChuyenKhoan(false)
                  }}
                />

                <input
                  type="tel"
                  placeholder="Số điện thoại"
                  value={soDienThoai}
                  onChange={(e) => {
                    setSoDienThoai(e.target.value)
                    setDaBaoChuyenKhoan(false)
                  }}
                />

                {/* TỈNH / THÀNH PHỐ */}
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Tỉnh / Thành phố"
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
                    onChange={(e) => {
                      setTuKhoaTinh(e.target.value)
                      setTinhThanh('')
                      setPhuongXa('')
                      setDanhSachPhuongXa([])
                      setHienDanhSachTinh(true)
                    }}
                  />

                  {hienDanhSachTinh && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        maxHeight: '220px',
                        overflowY: 'auto',
                        background: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        zIndex: 1000
                      }}
                    >
                      {dangTaiTinh ? (
                        <p style={{ padding: '10px' }}>
                          Đang tải tỉnh/thành phố...
                        </p>
                      ) : tinhDuocLoc.length > 0 ? (
                        tinhDuocLoc.map((item) => (
                          <div
                            key={item.ma_tinh}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => chonTinh(item)}
                            style={{
                              padding: '10px',
                              cursor: 'pointer',
                              borderBottom: '1px solid #eee'
                            }}
                          >
                            {item.ten}
                          </div>
                        ))
                      ) : (
                        <p style={{ padding: '10px' }}>
                          Không tìm thấy tỉnh/thành phố.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* PHƯỜNG / XÃ */}
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder={
                      tinhThanh
                        ? 'Phường / Xã'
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
                    onChange={(e) => {
                      setTuKhoaPhuongXa(e.target.value)
                      setPhuongXa('')
                      setHienDanhSachPhuongXa(true)
                    }}
                  />

                  {hienDanhSachPhuongXa && tinhThanh && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        maxHeight: '220px',
                        overflowY: 'auto',
                        background: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        zIndex: 1000
                      }}
                    >
                      {dangTaiPhuongXa ? (
                        <p style={{ padding: '10px' }}>
                          Đang tải phường/xã...
                        </p>
                      ) : phuongXaDuocLoc.length > 0 ? (
                        phuongXaDuocLoc.map((item) => (
                          <div
                            key={item.ma_xa}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => chonPhuongXa(item)}
                            style={{
                              padding: '10px',
                              cursor: 'pointer',
                              borderBottom: '1px solid #eee'
                            }}
                          >
                            {item.ten}
                          </div>
                        ))
                      ) : (
                        <p style={{ padding: '10px' }}>
                          Không tìm thấy phường/xã.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  placeholder="Số nhà, tên đường"
                  value={diaChiChiTiet}
                  onChange={(e) => setDiaChiChiTiet(e.target.value)}
                />

                <textarea
                  placeholder="Ghi chú đơn hàng"
                  rows="3"
                  value={ghiChu}
                  onChange={(e) => setGhiChu(e.target.value)}
                />
              </>
            )}

          </section>

          {/* THÔNG TIN ĐƠN HÀNG */}
          <section className="checkout-order">

            <h2>Đơn hàng của bạn</h2>

            <div className="checkout-products">
              {gioHang.length === 0 ? (
                <p>Giỏ hàng hiện đang trống.</p>
              ) : (
                gioHang.map((item) => {
                  const sanPham = danhSachSanPham.find(
                    p => p.maSP === item.maSp
                  )

                  return (
                    <div
                      className="checkout-product"
                      key={`${item.maGh}-${item.maSp}`}
                    >
                      {sanPham?.hinhAnh ? (
                        <img
                          src={sanPham.hinhAnh}
                          alt={item.tenSP}
                          className="checkout-product-image"
                        />
                      ) : (
                        <div className="checkout-product-image-placeholder">
                          🐾
                        </div>
                      )}

                      <div className="checkout-product-info">
                        <strong>{item.tenSP}</strong>
                        <p>Số lượng: {item.soLuong}</p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* PHƯƠNG THỨC GIAO HÀNG */}
            <h3>Phương thức giao hàng</h3>

            <div className="checkout-method">
              <label>
                <input
                  type="radio"
                  name="vanChuyen"
                  value="tieuChuan"
                  checked={vanChuyen === 'tieuChuan'}
                  onChange={(e) => setVanChuyen(e.target.value)}
                />
                Giao hàng tiêu chuẩn
                {cungThanhPho && ' - Miễn phí'}
              </label>

              <label>
                <input
                  type="radio"
                  name="vanChuyen"
                  value="nhanh"
                  checked={vanChuyen === 'nhanh'}
                  onChange={(e) => setVanChuyen(e.target.value)}
                />
                Giao hàng nhanh
              </label>

              <label>
                <input
                  type="radio"
                  name="vanChuyen"
                  value="hoaToc"
                  checked={vanChuyen === 'hoaToc'}
                  onChange={(e) => setVanChuyen(e.target.value)}
                />
                Giao hàng hỏa tốc
              </label>
            </div>

            {/* PHƯƠNG THỨC THANH TOÁN */}
            <h3>Phương thức thanh toán</h3>

            <div className="checkout-method">
              <label>
                <input
                  type="radio"
                  name="thanhToan"
                  value="COD"
                  checked={thanhToan === 'COD'}
                  onChange={() => {
                    setThanhToan('COD')
                    setDaBaoChuyenKhoan(false)
                  }}
                />
                Thanh toán khi nhận hàng (COD)
              </label>

              <label>
                <input
                  type="radio"
                  name="thanhToan"
                  value="ChuyenKhoan"
                  checked={thanhToan === 'ChuyenKhoan'}
                  onChange={() => {
                    setThanhToan('ChuyenKhoan')
                    setDaBaoChuyenKhoan(false)
                  }}
                />
                Chuyển khoản ngân hàng
              </label>
            </div>

            {/* THÔNG TIN CHUYỂN KHOẢN */}
            {thanhToan === 'ChuyenKhoan' && (
              <div className="checkout-bank">
                <h3>Thông tin chuyển khoản</h3>

                <p>
                  <strong>Ngân hàng:</strong> Vietcombank
                </p>

                <p>
                  <strong>Chủ tài khoản:</strong> TRAN DANG KHOA
                </p>

                <p>
                  <strong>Số tài khoản:</strong> 1042298509
                </p>

                <p>
                  <strong>Nội dung chuyển khoản:</strong>
                  {' '}
                  {noiDungChuyenKhoan || 'Vui lòng nhập thông tin người nhận'}
                </p>

                <p>
                  <strong>Số tiền cần chuyển:</strong>
                  {' '}
                  {money(tongThanhToan)}
                </p>

                <p className="checkout-bank-note">
                  Vui lòng chuyển khoản đúng số tiền và nội dung trên.
                  SenPetopia sẽ kiểm tra giao dịch trước khi xác nhận thanh toán.
                </p>

                <button
                  type="button"
                  onClick={baoDaChuyenKhoan}
                  disabled={
                    daBaoChuyenKhoan ||
                    !hoTen.trim() ||
                    !soDienThoai.trim()
                  }
                >
                  {daBaoChuyenKhoan
                    ? 'Đã báo chuyển khoản'
                    : 'Đã chuyển khoản'}
                </button>
              </div>
            )}

            {/* TỔNG TIỀN */}
            <div className="checkout-total">
              <p>
                Tổng tiền hàng:
                <strong>{money(tongTien)}</strong>
              </p>

              <p>
                Phí giao hàng:
                <strong>{money(phiGiaoHang)}</strong>
              </p>

              <h2>
                Tổng thanh toán: {money(tongThanhToan)}
              </h2>
            </div>

            <button
              className="checkout-submit"
              onClick={datHang}
              disabled={
                gioHang.length === 0 ||
                loadingDiaChi ||
                !maKh ||
                dangDatHang
              }
            >
              {dangDatHang ? 'Đang xử lý đặt hàng...' : 'Đặt hàng'}
            </button>

          </section>
        </div>
      </div>

      {/* THÔNG BÁO ĐẶT HÀNG THÀNH CÔNG */}
      {thongBaoDatHang && (
        <div className="checkout-success-overlay">
          <div className="checkout-success-modal">

            <div className="checkout-success-header">
              <div className="checkout-success-icon">
                ✓
              </div>

              <h2>Đặt hàng thành công!</h2>

              <p>
                Cảm ơn bạn đã mua sắm tại SenPetopia ❤️
              </p>
            </div>

            <hr className="checkout-success-divider" />

            <h3>Thông tin đơn hàng</h3>

            <div className="checkout-success-row">
              <span>Mã đơn hàng:</span>
              <strong>{thongBaoDatHang.maDh}</strong>
            </div>

            <div className="checkout-success-row">
              <span>Tổng tiền hàng:</span>
              <strong>{money(thongBaoDatHang.tongTienHang)}</strong>
            </div>

            <div className="checkout-success-row">
              <span>Phí giao hàng:</span>
              <strong>{money(thongBaoDatHang.phiGiaoHang)}</strong>
            </div>

            <div className="checkout-success-row">
              <strong>Tổng thanh toán:</strong>
              <strong className="checkout-success-total">
                {money(thongBaoDatHang.tongThanhToan)}
              </strong>
            </div>

            <hr className="checkout-success-divider" />

            <div className="checkout-success-row">
              <span>Trạng thái đơn hàng:</span>
              <strong className="checkout-success-order-status">
                Chờ xác nhận
              </strong>
            </div>

            <div className="checkout-success-row">
              <span>Thanh toán:</span>
              <strong className="checkout-success-payment-status">
                {thongBaoDatHang.trangThaiThanhToan}
              </strong>
            </div>

            <div className="checkout-success-note">
              <strong>Thông báo</strong>

              <p>
                SenPetopia sẽ kiểm tra giao dịch trước khi xác nhận thanh toán.
                Cảm ơn bạn đã kiên nhẫn chờ đợi!
              </p>
            </div>

            <button
              type="button"
              className="checkout-success-button"
              onClick={() => navigate('/')}
            >
              Tiếp tục mua sắm
            </button>

          </div>
        </div>
      )}
    </div>
  )
}
