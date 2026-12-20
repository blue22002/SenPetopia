
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'

//const API_URL = 'http://localhost:5181/api/DonHang'
const API_URL = 'https://senpetopia-api.onrender.com/api/DonHang'

// 4 trạng thái chính
const trangThaiDonHang = {
  ChoXacNhan: 'Chờ xác nhận',
  DangGiao: 'Đang giao',
  HoanThanh: 'Hoàn thành',
  DaHuy: 'Đã hủy',
}

// Gom các trạng thái cũ vào 4 nhóm
const nhomTrangThai = {
  ChoXacNhan: ['ChoXacNhan', 'DaXacNhan', 'DangXuLy'],
  DangGiao: ['DangGiao'],
  HoanThanh: ['DaGiao', 'HoanThanh'],
  DaHuy: ['DaHuy'],
}

const money = (n) =>
  Number(n || 0).toLocaleString('vi-VN') + '₫'

// Xác định trạng thái hiển thị
const layTrangThaiNhom = (trangThai) => {
  return (
    Object.entries(nhomTrangThai).find(([key, values]) =>
      values.includes(trangThai)
    )?.[0] || 'ChoXacNhan'
  )
}

export default function DonHangAdmin({ onBack }) {
  const navigate = useNavigate()

  const [donHangs, setDonHangs] = useState([])
  const [tabDangChon, setTabDangChon] = useState('ChoXacNhan')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dangXuLy, setDangXuLy] = useState('')
  const [donHangDangXem, setDonHangDangXem] = useState(null)
  const [trangThaiMoi, setTrangThaiMoi] = useState('')

  // Tải đơn hàng từ API
  const taiDonHang = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_URL}/admin`)

      if (!response.ok) {
        throw new Error('Không thể tải danh sách đơn hàng.')
      }

      const data = await response.json()
      setDonHangs(data)

      setDonHangDangXem((current) => {
        if (!current) return null
        return data.find((dh) => dh.maDh === current.maDh) || null
      })
    } catch (err) {
      setError(err.message || 'Không thể kết nối máy chủ.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    taiDonHang()
  }, [])

  // Mở hoặc đóng chi tiết bằng mã đơn
  const xemChiTiet = (dh) => {
    if (donHangDangXem?.maDh === dh.maDh) {
      setDonHangDangXem(null)
      return
    }

    setDonHangDangXem(dh)
    setTrangThaiMoi(layTrangThaiNhom(dh.trangThai))
  }

  // Xác nhận thanh toán chuyển khoản
  const xacNhanThanhToan = async (maDh) => {
    if (!window.confirm(`Xác nhận đã nhận tiền đơn hàng ${maDh}?`)) {
      return
    }

    try {
      setDangXuLy(maDh)

      const response = await fetch(
        `${API_URL}/xac-nhan-thanh-toan/${maDh}`,
        { method: 'PUT' }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Xác nhận thất bại.')
      }

      alert(data.message)
      await taiDonHang()
    } catch (err) {
      alert(err.message)
    } finally {
      setDangXuLy('')
    }
  }

  // Cập nhật trạng thái đơn hàng
  const capNhatTrangThai = async () => {
    if (!donHangDangXem) return

    const trangThaiHienTai = layTrangThaiNhom(
      donHangDangXem.trangThai
    )

    if (trangThaiMoi === trangThaiHienTai) {
      alert('Trạng thái chưa thay đổi.')
      return
    }

    if (
      donHangDangXem.trangThai === 'DaHuy' &&
      trangThaiMoi !== 'DaHuy'
    ) {
      alert('Đơn hàng đã hủy không thể chuyển sang trạng thái khác.')
      return
    }

    if (
      !window.confirm(
        `Bạn có chắc muốn cập nhật trạng thái đơn hàng ${donHangDangXem.maDh}?`
      )
    ) {
      return
    }

    try {
      setDangXuLy(donHangDangXem.maDh)

      const response = await fetch(
        `${API_URL}/cap-nhat-trang-thai/${donHangDangXem.maDh}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            trangThai: trangThaiMoi,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Cập nhật trạng thái thất bại.'
        )
      }

      alert(data.message || 'Cập nhật trạng thái thành công!')

      setTabDangChon(trangThaiMoi)

      await taiDonHang()

      setDonHangDangXem(null)
    } catch (err) {
      alert(err.message || 'Không thể cập nhật trạng thái.')
    } finally {
      setDangXuLy('')
    }
  }

  // Lọc đơn theo 4 nhóm trạng thái
  const donHangTheoTab = donHangs.filter((dh) => {
    return nhomTrangThai[tabDangChon]?.includes(dh.trangThai)
  })

  // Hiển thị phương thức thanh toán
  const phuongThucThanhToan = (dh) => {
    const phuongThuc = dh.thanhToan?.phuongThuc?.toLowerCase()

    if (phuongThuc === 'cod') {
      return 'Thanh toán khi nhận hàng (COD)'
    }

    if (phuongThuc === 'chuyenkhoan') {
      return 'Chuyển khoản'
    }

    return 'Chưa có thông tin'
  }

  return (
    <div className="order-page">
      <header className="order-header">
        <button onClick={onBack || (() => navigate('/'))}>
          ← Quay lại
        </button>

        <h2>📦 Quản lý đơn hàng</h2>

        <button onClick={taiDonHang}>
          ↻ Làm mới
        </button>
      </header>

      <main className="order-content">
        {/* Các tab trạng thái */}
        <div className="admin-order-tabs">
          <button
            className={tabDangChon === 'ChoXacNhan' ? 'active' : ''}
            onClick={() => {
              setTabDangChon('ChoXacNhan')
              setDonHangDangXem(null)
            }}
          >
            Chờ xác nhận
          </button>

          <button
            className={tabDangChon === 'DangGiao' ? 'active' : ''}
            onClick={() => {
              setTabDangChon('DangGiao')
              setDonHangDangXem(null)
            }}
          >
            Đang giao
          </button>

          <button
            className={tabDangChon === 'HoanThanh' ? 'active' : ''}
            onClick={() => {
              setTabDangChon('HoanThanh')
              setDonHangDangXem(null)
            }}
          >
            Hoàn thành
          </button>

          <button
            className={tabDangChon === 'DaHuy' ? 'active' : ''}
            onClick={() => {
              setTabDangChon('DaHuy')
              setDonHangDangXem(null)
            }}
          >
            Đã hủy
          </button>
        </div>

        {loading && <p>Đang tải đơn hàng...</p>}

        {error && (
          <p className="order-error">{error}</p>
        )}

        {!loading && !error && donHangTheoTab.length === 0 && (
          <div className="order-empty">
            <span>📦</span>
            <h3>Không có đơn hàng trong mục này</h3>
          </div>
        )}

        {!loading && !error && donHangTheoTab.length > 0 && (
          <div className="order-list">
            {donHangTheoTab.map((dh) => {
              const phuongThuc =
                dh.thanhToan?.phuongThuc?.toLowerCase()

              const daThanhToan =
                dh.thanhToan?.trangThai === 'DaThanhToan'

              const dangMo = donHangDangXem?.maDh === dh.maDh

              return (
                <article className="order-card" key={dh.maDh}>
                  {/* Tiêu đề đơn hàng */}
                  <div className="order-card-header">
                    <strong>Mã đơn: {dh.maDh}</strong>

                    <span>
                      {trangThaiDonHang[
                        layTrangThaiNhom(dh.trangThai)
                      ]}
                    </span>
                  </div>

                  <div className="order-card-body">
                    <p>
                      Khách hàng: {dh.hoTen || dh.maKh}
                    </p>

                    <p>
                      Ngày đặt:{' '}
                      {new Date(dh.ngayDat).toLocaleString('vi-VN')}
                    </p>

                    {/* Tổng tiền và cập nhật trạng thái */}
                    <div className="order-summary-actions">
                      <strong className="order-total">
                        Tổng tiền: {money(dh.tongTien)}
                      </strong>

                      {dangMo && (
                        <div className="order-status-control">
                          <select
                            value={trangThaiMoi}
                            onChange={(e) =>
                              setTrangThaiMoi(e.target.value)
                            }
                            disabled={dangXuLy === dh.maDh}
                          >
                            {Object.entries(trangThaiDonHang).map(
                              ([key, value]) => (
                                <option
                                  value={key}
                                  key={key}
                                  disabled={
                                    dh.trangThai === 'DaHuy' &&
                                    key !== 'DaHuy'
                                  }
                                >
                                  {value}
                                </option>
                              )
                            )}
                          </select>

                          <button
                            className="order-update-button"
                            onClick={capNhatTrangThai}
                            disabled={
                              dangXuLy === dh.maDh ||
                              trangThaiMoi ===
                                layTrangThaiNhom(dh.trangThai)
                            }
                          >
                            {dangXuLy === dh.maDh
                              ? 'Đang cập nhật...'
                              : 'Cập nhật'}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Nút xem chi tiết - dùng chung CSS với khách hàng */}
                    <button
                      type="button"
                      className="order-detail-btn"
                      onClick={() => xemChiTiet(dh)}
                    >
                      {dangMo
                        ? 'Thu gọn chi tiết ▲'
                        : 'Xem chi tiết đơn hàng ▼'}
                    </button>

                    {/* Chi tiết đơn hàng */}
                    {dangMo && (
                      <div className="order-detail-section">
                        <h3>Thông tin đơn hàng</h3>

                        <p>
                          <strong>Mã khách hàng:</strong> {dh.maKh}
                        </p>

                        <p>
                          <strong>Khách hàng:</strong> {dh.hoTen}
                        </p>

                        <p>
                          <strong>Số điện thoại:</strong>{' '}
                          {dh.sdt || 'Xem trong địa chỉ giao hàng'}
                        </p>

                        <p>
                          <strong>Địa chỉ:</strong> {dh.diaChiGiaoHang}
                        </p>

                        {dh.ghiChu && (
                          <p>
                            <strong>Ghi chú:</strong> {dh.ghiChu}
                          </p>
                        )}

                        <h3>Sản phẩm đã đặt</h3>

                        {dh.chiTiet?.length > 0 ? (
                          dh.chiTiet.map((sp) => (
                            <div
                              className="order-detail-product"
                              key={sp.maSp}
                            >
                              <strong>{sp.tenSp}</strong>
                              <p>Số lượng: {sp.soLuong}</p>
                              <p>Đơn giá: {money(sp.donGia)}</p>
                              <p>Thành tiền: {money(sp.thanhTien)}</p>
                            </div>
                          ))
                        ) : (
                          <p>Không có chi tiết sản phẩm.</p>
                        )}

                        <h3>Thông tin thanh toán</h3>

                        <p>
                          <strong>Phương thức:</strong>{' '}
                          {phuongThucThanhToan(dh)}
                        </p>

                        <p>
                          <strong>Trạng thái thanh toán:</strong>{' '}
                          {daThanhToan
                            ? 'Đã thanh toán'
                            : 'Chờ thanh toán'}
                        </p>

                        {phuongThuc === 'chuyenkhoan' &&
                          !daThanhToan &&
                          dh.trangThai !== 'DaHuy' && (
                            <button
                              className="order-payment-button"
                              disabled={dangXuLy === dh.maDh}
                              onClick={() =>
                                xacNhanThanhToan(dh.maDh)
                              }
                            >
                              {dangXuLy === dh.maDh
                                ? 'Đang xác nhận...'
                                : 'Xác nhận đã nhận tiền'}
                            </button>
                          )}
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
