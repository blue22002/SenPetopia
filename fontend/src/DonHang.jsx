
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'

const API_URL = 'https://senpetopia-api.onrender.com/api/DonHang'
 //const API_URL = 'http://localhost:5181/api/DonHang'

const money = (n) =>
  Number(n || 0).toLocaleString('vi-VN') + '₫'

const trangThaiDonHang = {
  ChoXacNhan: 'Chờ xác nhận',
  DaXacNhan: 'Đã xác nhận',
  DangGiao: 'Đang giao hàng',
  DaGiao: 'Đã giao hàng',
  HoanThanh: 'Hoàn thành',
  DaHuy: 'Đã hủy',
}

const trangThaiThanhToan = {
  ChoThanhToan: 'Chờ thanh toán',
  DaBaoChuyenKhoan: 'Đã báo chuyển khoản',
  DaThanhToan: 'Đã thanh toán',
}

export default function DonHang() {
  const navigate = useNavigate()

  const taiKhoan = JSON.parse(
    localStorage.getItem('taiKhoan') || 'null'
  )

  const [donHangs, setDonHangs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [donDangMo, setDonDangMo] = useState(null)

  useEffect(() => {
    if (!taiKhoan?.maKh || taiKhoan.vaiTro !== 'KhachHang') {
      setError('Không tìm thấy thông tin khách hàng.')
      setLoading(false)
      return
    }

    fetch(`${API_URL}/khach-hang/${taiKhoan.maKh}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải đơn hàng')
        return res.json()
      })
      .then((data) => setDonHangs(Array.isArray(data) ? data : []))
      .catch(() => setError('Không thể kết nối đến máy chủ.'))
      .finally(() => setLoading(false))
  }, [])

  const hienThiNgay = (ngay) => {
    if (!ngay) return 'Không có thông tin'
    return new Date(ngay).toLocaleString('vi-VN')
  }

  const hienThiTrangThai = (trangThai) =>
    trangThaiDonHang[trangThai] || trangThai || 'Chưa cập nhật'

  const hienThiThanhToan = (trangThai) =>
    trangThaiThanhToan[trangThai] || trangThai || 'Chưa có thông tin'

  const doiTrangThai = (maDh) => {
    setDonDangMo(donDangMo === maDh ? null : maDh)
  }

  return (
    <div className="order-page">
      <header className="order-header">
        <button onClick={() => navigate('/')}>
          ← Trang chủ
        </button>
        <h2>📦 Đơn hàng của tôi</h2>
      </header>

      <main className="order-content">
        {loading && <p>Đang tải đơn hàng...</p>}

        {error && <p className="order-error">{error}</p>}

        {!loading && !error && donHangs.length === 0 && (
          <div className="order-empty">
            <span>📦</span>
            <h3>Bạn chưa có đơn hàng nào</h3>
            <button onClick={() => navigate('/')}>
              Tiếp tục mua sắm
            </button>
          </div>
        )}

        {!loading && !error && donHangs.length > 0 && (
          <div className="order-list">
            {donHangs.map((dh) => (
              <article className="order-card" key={dh.maDh}>
                <div className="order-card-header">
                  <strong>Mã đơn: {dh.maDh}</strong>
                  <span>
                    {hienThiTrangThai(dh.trangThai)}
                  </span>
                </div>

                <div className="order-card-body">
                  <p>
                    Ngày đặt: {hienThiNgay(dh.ngayDat)}
                  </p>

                  <p>
                    Địa chỉ: {dh.diaChiGiaoHang}
                  </p>

                  {dh.ghiChu && <p>Ghi chú: {dh.ghiChu}</p>}

                  <strong className="order-total">
                    Tổng tiền: {money(dh.tongTien)}
                  </strong>

                  <button
                    type="button"
                    className="order-detail-btn"
                    onClick={() => doiTrangThai(dh.maDh)}
                  >
                    {donDangMo === dh.maDh
                      ? 'Thu gọn chi tiết ▲'
                      : 'Xem chi tiết đơn hàng ▼'}
                  </button>

                  {donDangMo === dh.maDh && (
                    <div className="order-detail">
                      <h3>Sản phẩm đã đặt</h3>

                      {dh.chiTiet?.length > 0 ? (
                        <div className="order-product-list">
                          {dh.chiTiet.map((sp, index) => (
                            <div
                              className="order-product"
                              key={`${sp.maSp}-${index}`}
                            >
                              <div>
                                <strong>{sp.tenSp}</strong>
                                <p>Số lượng: {sp.soLuong}</p>
                              </div>

                              <div className="order-product-price">
                                <p>Đơn giá: {money(sp.donGia)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p>Không có thông tin sản phẩm.</p>
                      )}

                      <h3>Thông tin thanh toán</h3>

                      {dh.thanhToan ? (
                        <>
                          <p>
                            Phương thức:{' '}
                            {dh.thanhToan.phuongThuc === 'COD'
                              ? 'Thanh toán khi nhận hàng'
                              : 'Chuyển khoản'}
                          </p>

                          <p>
                            Trạng thái thanh toán:{' '}
                            {hienThiThanhToan(
                              dh.thanhToan.trangThai
                            )}
                          </p>

                          <p>
                            Phí vận chuyển:{' '}
                            {money(
                              Number(dh.tongTien || 0) -
                              (dh.chiTiet || []).reduce(
                                (tong, sp) =>
                                  tong + Number(sp.thanhTien || 0),
                                0
                              )
                            )}
                          </p>

                          <p>
                            Tổng thanh toán: {money(dh.tongTien)}
                          </p>

                          {dh.thanhToan.ngayThanhToan && (
                            <p>
                              Ngày thanh toán:{' '}
                              {hienThiNgay(
                                dh.thanhToan.ngayThanhToan
                              )}
                            </p>
                          )}
                        </>
                      ) : (
                        <p>Chưa có thông tin thanh toán.</p>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
