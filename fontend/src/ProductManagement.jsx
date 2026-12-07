
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = 'https://senpetopia-api.onrender.com/api/SanPham'
 //const API_URL = 'http://localhost:5181/api/SanPham'

const money = (n) => Number(n).toLocaleString('vi-VN') + '₫'

export default function ProductManagement() {
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [tenSP, setTenSP] = useState('')
  const [danhMuc, setDanhMuc] = useState('DM001')
  const [giaBan, setGiaBan] = useState('')
  const [soLuongTon, setSoLuongTon] = useState('')
  const [sanPhamDangSua, setSanPhamDangSua] = useState(null)

  const loadProducts = async () => {
    try {
      const res = await fetch(API_URL)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setProducts(data)
    } catch {
      alert('Không thể tải danh sách sản phẩm')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const addProduct = async (e) => {
    e.preventDefault()

    try {
      const url = sanPhamDangSua
        ? `${API_URL}/${sanPhamDangSua.maSP}`
        : API_URL

      const method = sanPhamDangSua ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          maSp: sanPhamDangSua ? sanPhamDangSua.maSP : 'SP' + Date.now(),
          maDm: danhMuc,
          tenSp: tenSP,
          giaBan: Number(giaBan),
          soLuongTon: Number(soLuongTon),
          trangThai: true
        })
      })

      if (!res.ok) throw new Error()

      alert(
        sanPhamDangSua
          ? 'Cập nhật sản phẩm thành công!'
          : 'Thêm sản phẩm thành công!'
      )

      setTenSP('')
      setGiaBan('')
      setSoLuongTon('')
      setDanhMuc('DM001')
      setSanPhamDangSua(null)

      loadProducts()
    } catch {
      alert(
        sanPhamDangSua
          ? 'Không thể cập nhật sản phẩm'
          : 'Không thể thêm sản phẩm'
      )
    }
  }

  const deleteProduct = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!res.ok) throw new Error()

      alert('Xóa sản phẩm thành công!')
      loadProducts()
    } catch {
      alert('Không thể xóa sản phẩm')
    }
  }

  const editProduct = (p) => {
    setSanPhamDangSua(p)
    setTenSP(p.tenSP)
    setDanhMuc(p.maDM)
    setGiaBan(p.giaBan)
    setSoLuongTon(p.soLuongTon)
  }

  return (
    <div className="management-page">
      <div className="management-header">
        <button
          className="back-btn"
          onClick={() => navigate('/')}
        >
          ← Trang chủ
        </button>

        <h1>Quản lý sản phẩm</h1>
      </div>

      <section className="management-form">
        <h2>Thêm sản phẩm mới</h2>

        <form onSubmit={addProduct}>
          <input
            placeholder="Tên sản phẩm"
            value={tenSP}
            onChange={e => setTenSP(e.target.value)}
            required
          />

          <select
            value={danhMuc}
            onChange={e => setDanhMuc(e.target.value)}
          >
            <option value="DM001">Thức ăn</option>
            <option value="DM002">Đồ chơi</option>
            <option value="DM003">Phụ kiện</option>
            <option value="DM004">Vệ sinh</option>
          </select>

          <input
            type="number"
            placeholder="Giá bán"
            min="0"
            value={giaBan}
            onChange={e => setGiaBan(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Số lượng tồn"
            min="0"
            value={soLuongTon}
            onChange={e => setSoLuongTon(e.target.value)}
            required
          />

          <button type="submit" className="add-product-btn">
            {sanPhamDangSua ? 'Cập nhật sản phẩm' : '+ Thêm sản phẩm'}
          </button>
        </form>
      </section>

      <section className="management-list">
        <h2>Danh sách sản phẩm</h2>

        {loading ? (
          <p className="status-message">Đang tải sản phẩm...</p>
        ) : (
          <div className="table-container">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Mã SP</th>
                  <th>Tên sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Giá bán</th>
                  <th>Số lượng</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {products.map(p => (
                  <tr key={p.maSP}>
                    <td>{p.maSP}</td>
                    <td>{p.tenSP}</td>
                    <td>{p.danhMuc}</td>
                    <td>{money(p.giaBan)}</td>
                    <td>{p.soLuongTon}</td>

                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => editProduct(p)}
                      >
                        Sửa
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteProduct(p.maSP)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {products.length === 0 && (
              <p className="status-message">
                Chưa có sản phẩm nào.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
