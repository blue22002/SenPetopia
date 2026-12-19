
import { useEffect, useState } from 'react'

const API_URL = 'https://senpetopia-api.onrender.com/api/DiaChiGiaoHang'
//const API_URL = 'http://localhost:5181/api/DiaChiGiaoHang'

function DiaChiGiaoHang() {
  const [danhSach, setDanhSach] = useState([])
  const [maKh, setMaKh] = useState('')
  const [hoTen, setHoTen] = useState('')
  const [sdt, setSdt] = useState('')
  const [diaChi, setDiaChi] = useState('')

  useEffect(() => {
    const taiKhoan = JSON.parse(localStorage.getItem('taiKhoan'))
    if (!taiKhoan) return

    setMaKh(taiKhoan.maKh)
  }, [])

  useEffect(() => {
    if (maKh) {
      taiDanhSach()
    }
  }, [maKh])

  const taiDanhSach = async () => {
    try {
      const res = await fetch(`${API_URL}/khach-hang/${maKh}`)
      const data = await res.json()
      setDanhSach(data)
    } catch (error) {
      console.error('Lỗi tải địa chỉ:', error)
    }
  }

  const themDiaChi = async (e) => {
    e.preventDefault()

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        maKh,
        hoTenNguoiNhan: hoTen,
        sdtNguoiNhan: sdt,
        diaChiChiTiet: diaChi,
        laMacDinh: danhSach.length === 0
      })
    })

    if (res.ok) {
      setHoTen('')
      setSdt('')
      setDiaChi('')
      taiDanhSach()
    } else {
      alert('Không thể thêm địa chỉ')
    }
  }

  const xoaDiaChi = async (maDiaChi) => {
    if (!window.confirm('Bạn có chắc muốn xóa địa chỉ này?')) return

    const res = await fetch(`${API_URL}/${maDiaChi}`, {
      method: 'DELETE'
    })

    if (res.ok) taiDanhSach()
    else alert('Không thể xóa địa chỉ')
  }

  const datMacDinh = async (maDiaChi) => {
    const res = await fetch(`${API_URL}/mac-dinh/${maDiaChi}`, {
      method: 'PUT'
    })

    if (res.ok) taiDanhSach()
    else alert('Không thể đặt địa chỉ mặc định')
  }

  if (!maKh) {
    return <p>Vui lòng đăng nhập bằng tài khoản khách hàng.</p>
  }

  return (
    <div>
      <h2>Địa chỉ giao hàng</h2>

      <form onSubmit={themDiaChi}>
        <input
          placeholder="Họ tên người nhận"
          value={hoTen}
          onChange={(e) => setHoTen(e.target.value)}
          required
        />

        <input
          placeholder="Số điện thoại"
          value={sdt}
          onChange={(e) => setSdt(e.target.value)}
          required
        />

        <textarea
          placeholder="Địa chỉ chi tiết"
          value={diaChi}
          onChange={(e) => setDiaChi(e.target.value)}
          required
        />

        <button type="submit">Thêm địa chỉ</button>
      </form>

      <hr />

      {danhSach.map((item) => (
        <div key={item.maDiaChi}>
          <h4>{item.hoTenNguoiNhan}</h4>
          <p>{item.sdtNguoiNhan}</p>
          <p>{item.diaChiChiTiet}</p>

          {item.laMacDinh ? (
            <strong>Địa chỉ mặc định</strong>
          ) : (
            <button onClick={() => datMacDinh(item.maDiaChi)}>
              Đặt làm mặc định
            </button>
          )}

          <button onClick={() => xoaDiaChi(item.maDiaChi)}>
            Xóa
          </button>
        </div>
      ))}
    </div>
  )
}

export default DiaChiGiaoHang
