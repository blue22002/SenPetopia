
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

// API giỏ hàng
const API_URL = 'http://localhost:5181/api/GioHang'

// API khách hàng
const KHACH_HANG_API = 'http://localhost:5181/api/KhachHang'

const money = (n) =>
  Number(n).toLocaleString('vi-VN') + '₫'

export default function GioHang() {
  const navigate = useNavigate()

  const taiKhoan = JSON.parse(
    localStorage.getItem('taiKhoan') || 'null'
  )

  const [maKh, setMaKh] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Tải giỏ hàng
  const taiGioHang = async (idKhachHang) => {
    const res = await fetch(`${API_URL}/${idKhachHang}`)

    if (!res.ok) {
      throw new Error('Không thể tải giỏ hàng.')
    }

    const data = await res.json()
    setItems(data)
  }

  // Khởi tạo giỏ hàng
  useEffect(() => {
    const khoiTao = async () => {
      try {
        if (!taiKhoan || taiKhoan.vaiTro !== 'KhachHang') {
          navigate('/dang-nhap')
          return
        }

        const res = await fetch(
          `${KHACH_HANG_API}/theo-tai-khoan/${taiKhoan.maTk}`
        )

        if (!res.ok) {
          throw new Error('Không tìm thấy khách hàng.')
        }

        const data = await res.json()

        setMaKh(data.maKh)
        await taiGioHang(data.maKh)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    khoiTao()
  }, [])

  // Cập nhật số lượng sản phẩm
  const capNhatSoLuong = async (item, soLuongMoi) => {
    if (soLuongMoi < 1) return

    try {
      const res = await fetch(
        `${API_URL}/cap-nhat/${item.maGh}/${item.maSp}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            soLuong: soLuongMoi
          })
        }
      )

      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        throw new Error(
          data.message || 'Không thể cập nhật số lượng.'
        )
      }

      await taiGioHang(maKh)
    } catch (err) {
      alert(err.message || 'Không thể cập nhật số lượng.')
    }
  }

  // Xóa sản phẩm khỏi giỏ hàng
  const xoaSanPham = async (maGh, maSp) => {
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
      return
    }

    try {
      const res = await fetch(
        `${API_URL}/xoa/${maGh}/${maSp}`,
        {
          method: 'DELETE'
        }
      )

      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        throw new Error(
          data.message || 'Không thể xóa sản phẩm.'
        )
      }

      await taiGioHang(maKh)
    } catch (err) {
      alert(err.message || 'Không thể xóa sản phẩm.')
    }
  }

  // Chuyển sang trang thanh toán
  const thanhToan = () => {
    if (!maKh || items.length === 0) return

    localStorage.setItem(
      'gioHangThanhToan',
      JSON.stringify(items)
    )

    navigate('/thanh-toan')
  }

  // Tính tổng tiền
  const tongTien = items.reduce(
    (sum, item) => sum + Number(item.thanhTien),
    0
  )

  if (loading) {
    return <p>Đang tải giỏ hàng...</p>
  }

  return (
    <div className="cart-page">
      <div className="cart-container">

        <button
          className="cart-back-btn"
          onClick={() => navigate('/')}
        >
          ← Tiếp tục mua sắm
        </button>

        <h1>🛒 Giỏ hàng của tôi</h1>

        <p>
          Kiểm tra sản phẩm bạn đã chọn tại SenPetopia.
        </p>

        {error && (
          <p className="cart-error">{error}</p>
        )}

        {!error && items.length === 0 && (
          <div className="cart-empty">
            <span>🛒</span>

            <h2>Giỏ hàng đang trống</h2>

            <p>
              Hãy khám phá và chọn sản phẩm cho bé cưng nhé!
            </p>

            <button onClick={() => navigate('/')}>
              Khám phá cửa hàng
            </button>
          </div>
        )}

        {items.length > 0 && (
          <>
            <div className="cart-table-wrapper">
              <table className="cart-table">

                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Đơn giá</th>
                    <th>Số lượng</th>
                    <th>Thành tiền</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {items.map(item => (
                    <tr key={`${item.maGh}-${item.maSp}`}>
                      <td>{item.tenSP}</td>

                      <td>
                        {money(item.giaBan)}
                      </td>

                      <td>
                        <div className="cart-quantity">

                          <button
                            onClick={() =>
                              capNhatSoLuong(
                                item,
                                item.soLuong - 1
                              )
                            }
                            disabled={item.soLuong <= 1}
                          >
                            −
                          </button>

                          <strong>
                            {item.soLuong}
                          </strong>

                          <button
                            onClick={() =>
                              capNhatSoLuong(
                                item,
                                item.soLuong + 1
                              )
                            }
                            disabled={
                              item.soLuong >= item.soLuongTon
                            }
                          >
                            +
                          </button>

                        </div>
                      </td>

                      <td>
                        {money(item.thanhTien)}
                      </td>

                      <td>
                        <button
                          className="cart-delete-btn"
                          onClick={() =>
                            xoaSanPham(item.maGh, item.maSp)
                          }
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            <div className="cart-total">
              <span>Tổng thanh toán:</span>

              <strong>
                {money(tongTien)}
              </strong>
            </div>

            <div className="cart-checkout">
              <button onClick={thanhToan}>
                Thanh toán
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  )
}
