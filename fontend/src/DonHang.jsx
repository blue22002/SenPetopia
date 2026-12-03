
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './DonHang.css'
//const API_URL = 'https://senpetopia-api.onrender.com/api/DonHang'
const API_URL = 'http://localhost:5181/api/DonHang'
const money = (n) =>
  Number(n).toLocaleString('vi-VN') + '₫'

const trangThaiDonHang = {
  ChoXacNhan: 'Chờ xác nhận',
  DaXacNhan: 'Đã xác nhận',
  DangGiao: 'Đang giao hàng',
  DaGiao: 'Đã giao hàng',
  DaHuy: 'Đã hủy',
}

export default function DonHang() {
  const navigate = useNavigate()

  const taiKhoan = JSON.parse(
    localStorage.getItem('taiKhoan') || 'null'
  )

  const [donHangs, setDonHangs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
      .then((data) => setDonHangs(data))
      .catch(() => setError('Không thể kết nối đến máy chủ.'))
      .finally(() => setLoading(false))
  }, [])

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
                    {trangThaiDonHang[dh.trangThai] || dh.trangThai}
                  </span>
                </div>

                <div className="order-card-body">
                  <p>
                    Ngày đặt:{' '}
                    {new Date(dh.ngayDat).toLocaleString('vi-VN')}
                  </p>

                  <p>Địa chỉ: {dh.diaChiGiaoHang}</p>

                  {dh.ghiChu && <p>Ghi chú: {dh.ghiChu}</p>}

                  <strong className="order-total">
                    Tổng tiền: {money(dh.tongTien)}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
