
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const LOGIN_API = 'https://senpetopia-api.onrender.com/api/TaiKhoan/dang-nhap'
//const LOGIN_API = 'http://localhost:5181/api/TaiKhoan/dang-nhap'
export default function Login() {
  const [cheDo, setCheDo] = useState('login')
  const [tenDangNhap, setTenDangNhap] = useState('')
  const [matKhau, setMatKhau] = useState('')
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(LOGIN_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tenDangNhap,
          matKhau
        })
      })

     const data = await response.json()

    console.log('HTTP Status:', response.status)
    console.log('Phản hồi đăng ký:', data)

    if (!response.ok) {
      setError(data.message || 'Đăng ký thất bại')
      return
    }

      localStorage.setItem('taiKhoan', JSON.stringify(data))

      if (data.vaiTro === 'Admin' ||data.vaiTro === 'NhanVien') {
        navigate('/')
      } else if (data.vaiTro === 'KhachHang') {
        navigate('/')
      } else {
        setError('Tài khoản chưa được hỗ trợ truy cập giao diện này')
      }
    } catch {
      setError('Không thể kết nối đến máy chủ')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (matKhau !== xacNhanMatKhau) {
      setError('Mật khẩu xác nhận không khớp')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'https://senpetopia-api.onrender.com/api/TaiKhoan/dang-ky',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            tenDangNhap,
            matKhau,
            email
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Đăng ký thất bại')
        return
      }

      alert('Đăng ký thành công! Bạn có thể đăng nhập.')

      setTenDangNhap('')
      setMatKhau('')
      setXacNhanMatKhau('')
      setEmail('')
      setCheDo('login')
    } catch {
      setError('Không thể kết nối đến máy chủ')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = (e) => {
    e.preventDefault()
    setError('Chức năng đặt lại mật khẩu chưa được kết nối API.')
  }

  const chuyenCheDo = (mode) => {
    setCheDo(mode)
    setError('')
  }

  return (
    <div className="login-container">
      <form
        className="login-form"
        onSubmit={
          cheDo === 'login'
            ? handleLogin
            : cheDo === 'register'
              ? handleRegister
              : handleForgotPassword
        }
      >
        <h2>🐾 SenPetopia</h2>

        {cheDo === 'login' && (
          <>
            <h3>Đăng nhập</h3>

            <input
              type="text"
              placeholder="Tên đăng nhập"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Mật khẩu"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              required
            />

            <div style={{ textAlign: 'right' }}>
              <span
                onClick={() => chuyenCheDo('forgot')}
                style={{
                  color: '#d97736',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Quên mật khẩu?
              </span>
            </div>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>

            <button
              type="button"
              onClick={() => chuyenCheDo('register')}
            >
              Tạo tài khoản
            </button>
          </>
        )}

        {cheDo === 'register' && (
          <>
            <h3>Tạo tài khoản</h3>

            <input
              type="text"
              placeholder="Tên đăng nhập"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Mật khẩu"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Xác nhận mật khẩu"
              value={xacNhanMatKhau}
              onChange={(e) => setXacNhanMatKhau(e.target.value)}
              required
            />

            {error && <p className="error-message">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'Đang đăng ký...' : 'Đăng ký'}
            </button>

            <button
              type="button"
              onClick={() => chuyenCheDo('login')}
            >
              Quay lại đăng nhập
            </button>
          </>
        )}

        {cheDo === 'forgot' && (
          <>
            <h3>Quên mật khẩu</h3>

            <p style={{
              textAlign: 'center',
              color: '#887d74',
              fontSize: '14px'
            }}>
              Nhập email đã đăng ký để yêu cầu đặt lại mật khẩu.
            </p>

            <input
              type="email"
              placeholder="Email đăng ký"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && <p className="error-message">{error}</p>}

            <button type="submit">
              Gửi yêu cầu
            </button>

            <button
              type="button"
              onClick={() => chuyenCheDo('login')}
            >
              Quay lại đăng nhập
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => navigate('/')}
        >
          Quay lại trang chủ
        </button>
      </form>
    </div>
  )
}
