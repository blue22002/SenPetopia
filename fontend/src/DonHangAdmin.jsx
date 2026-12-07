
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'

// API đơn hàng
 const API_URL = 'https://senpetopia-api.onrender.com/api/DonHang'
//const API_URL = 'http://localhost:5181/api/DonHang'

const money = (n) =>
  Number(n).toLocaleString('vi-VN') + '₫'

// Các trạng thái đơn hàng trong Database
const trangThaiDonHang = {
  ChoXacNhan: 'Chờ xác nhận',
  DangXuLy: 'Đang xử lý',
  DangGiao: 'Đang giao hàng',
  HoanThanh: 'Hoàn thành',
  DaHuy: 'Đã hủy',
}

export default function DonHangAdmin() {
  const navigate = useNavigate()

  const [donHangs, setDonHangs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dangCapNhat, setDangCapNhat] = useState('')
  const [tabDangChon, setTabDangChon] = useState('ChoXuLy')

  // Lọc đơn hàng theo tab
  const donHangTheoTab = donHangs.filter((dh) => {
    if (tabDangChon === 'ChoXuLy') {
      return ['ChoXacNhan', 'DangXuLy'].includes(dh.trangThai)
    }

    if (tabDangChon === 'DangGiao') {
      return dh.trangThai === 'DangGiao'
    }

    if (tabDangChon === 'DaGiao') {
      return dh.trangThai === 'HoanThanh'
    }

    if (tabDangChon === 'DaHuy') {
      return dh.trangThai === 'DaHuy'
    }

    return false
  })

  // Tải danh sách đơn hàng
  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải đơn hàng')
        return res.json()
      })
      .then((data) => setDonHangs(data))
      .catch(() => setError('Không thể kết nối đến máy chủ.'))
      .finally(() => setLoading(false))
  }, [])

  // Cập nhật trạng thái đơn hàng
  const capNhatTrangThai = async (maDh, trangThaiMoi) => {
    try {
      setDangCapNhat(maDh)

      const res = await fetch(`${API_URL}/${maDh}/trang-thai`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(trangThaiMoi),
      })

      if (!res.ok) {
        throw new Error('Cập nhật thất bại')
      }

      setDonHangs((prev) =>
        prev.map((dh) =>
          dh.maDh === maDh
            ? { ...dh, trangThai: trangThaiMoi }
            : dh
        )
      )

      alert('Cập nhật trạng thái thành công!')
    } catch (error) {
      alert('Không thể cập nhật trạng thái đơn hàng.')
    } finally {
      setDangCapNhat('')
    }
  }

  return (
    <div className="order-page">
      <header className="order-header">
        <button onClick={() => navigate('/')}>
          ← Trang chủ
        </button>
        <h2>📦 Quản lý đơn hàng</h2>
      </header>

      <main className="order-content">
        <div className="admin-order-tabs">
          <button onClick={() => setTabDangChon('ChoXuLy')}>
            Chờ xử lý
          </button>

          <button onClick={() => setTabDangChon('DangGiao')}>
            Đang giao
          </button>

          <button onClick={() => setTabDangChon('DaGiao')}>
            Hoàn tất
          </button>

          <button onClick={() => setTabDangChon('DaHuy')}>
            Đã hủy
          </button>
        </div>

        {loading && <p>Đang tải đơn hàng...</p>}

        {error && <p className="order-error">{error}</p>}

        {!loading && !error && donHangTheoTab.length === 0 && (
          <div className="order-empty">
            <span>📦</span>
            <h3>Không có đơn hàng trong mục này</h3>
          </div>
        )}

        {!loading && !error && donHangTheoTab.length > 0 && (
          <div className="order-list">
            {donHangTheoTab.map((dh) => (
              <article className="order-card" key={dh.maDh}>
                <div className="order-card-header">
                  <strong>Mã đơn: {dh.maDh}</strong>
                  <span>
                    {trangThaiDonHang[dh.trangThai] || dh.trangThai}
                  </span>
                </div>

                <div className="order-card-body">
                  <p>
                    Ngày đặt: {new Date(dh.ngayDat).toLocaleString('vi-VN')}
                  </p>

                  <p>Mã khách hàng: {dh.maKh}</p>
                  <p>Địa chỉ: {dh.diaChiGiaoHang}</p>

                  {dh.ghiChu && <p>Ghi chú: {dh.ghiChu}</p>}

                  <strong className="order-total">
                    Tổng tiền: {money(dh.tongTien)}
                  </strong>

                  <div className="order-actions">
                    {/* Đơn hàng chờ xác nhận */}
                    {dh.trangThai === 'ChoXacNhan' && (
                      <>
                        <button
                          disabled={dangCapNhat === dh.maDh}
                          onClick={() =>
                            capNhatTrangThai(dh.maDh, 'DangXuLy')
                          }
                        >
                          Xác nhận đơn
                        </button>

                        <button
                          disabled={dangCapNhat === dh.maDh}
                          onClick={() =>
                            capNhatTrangThai(dh.maDh, 'DaHuy')
                          }
                        >
                          Hủy đơn
                        </button>
                      </>
                    )}

                    {/* Đơn hàng đang xử lý */}
                    {dh.trangThai === 'DangXuLy' && (
                      <button
                        disabled={dangCapNhat === dh.maDh}
                        onClick={() =>
                          capNhatTrangThai(dh.maDh, 'DangGiao')
                        }
                      >
                        Bắt đầu giao hàng
                      </button>
                    )}

                    {/* Đơn hàng đang giao */}
                    {dh.trangThai === 'DangGiao' && (
                      <button
                        disabled={dangCapNhat === dh.maDh}
                        onClick={() =>
                          capNhatTrangThai(dh.maDh, 'HoanThanh')
                        }
                      >
                        Xác nhận đã giao
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
