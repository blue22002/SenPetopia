
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

// API
const API_URL = 'https://senpetopia-api.onrender.com/api/SanPham'
const KHACH_HANG_API = 'https://senpetopia-api.onrender.com/api/KhachHang'
const GIO_HANG_API = 'https://senpetopia-api.onrender.com/api/GioHang'

//const API_URL = 'http://localhost:5181/api/SanPham'
//const KHACH_HANG_API = 'http://localhost:5181/api/KhachHang'
//const GIO_HANG_API = 'http://localhost:5181/api/GioHang'

const CATEGORIES = [
  {
    name: 'Thức ăn',
    description: 'Dinh dưỡng mỗi ngày',
    image: '/images/danh-muc-thuc-an.png',
  },
  {
    name: 'Đồ chơi',
    description: 'Vui chơi thỏa thích',
    image: '/images/danh-muc-do-choi.png',
  },
  {
    name: 'Phụ kiện',
    description: 'Những món đồ đáng yêu',
    image: '/images/danh-muc-phu-kien.png',
  },
  {
    name: 'Vệ sinh & chăm sóc',
    description: 'Chăm sóc bé mỗi ngày',
    image: '/images/danh-muc-ve-sinh-cham-soc.png',
  },
]

const money = (n) =>
  Number(n).toLocaleString('vi-VN') + '₫'

export default function Trangchu() {
  const navigate = useNavigate()

  const taiKhoan = JSON.parse(
    localStorage.getItem('taiKhoan') || 'null'
  )

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('Tất cả')
  const [menuOpen, setMenuOpen] = useState(false)

  // Thông tin giỏ hàng
  const [maKh, setMaKh] = useState(null)
  const [cartCount, setCartCount] = useState(0)

  // Lấy danh sách sản phẩm
  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Không thể tải sản phẩm')
        }
        return response.json()
      })
      .then((data) => setProducts(data.filter(p => p.trangThai !== false)))
      .catch(() => setError('Không thể kết nối đến máy chủ.'))
      .finally(() => setLoading(false))
  }, [])

  // Lấy mã khách hàng và số lượng giỏ hàng
  useEffect(() => {
    if (!taiKhoan?.maTk || taiKhoan.vaiTro !== 'KhachHang') return

    fetch(`${KHACH_HANG_API}/theo-tai-khoan/${taiKhoan.maTk}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không tìm thấy khách hàng')
        return res.json()
      })
      .then((data) => {
        setMaKh(data.maKh)

        return fetch(`${GIO_HANG_API}/${data.maKh}`)
      })
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải giỏ hàng')
        return res.json()
      })
      .then((data) => {
        setCartCount(
          data.reduce((sum, item) => sum + item.soLuong, 0)
        )
      })
      .catch((err) => {
        console.error('Lỗi tải giỏ hàng:', err)
      })
  }, [])

  const dangXuat = () => {
    localStorage.removeItem('taiKhoan')
    navigate('/dang-nhap')
  }

  // Thêm sản phẩm vào giỏ hàng
  const themVaoGioHang = async (maSp) => {
    if (!taiKhoan) {
      alert('Vui lòng đăng nhập để mua hàng!')
      navigate('/dang-nhap')
      return
    }

    if (taiKhoan.vaiTro !== 'KhachHang') {
      alert('Chức năng mua hàng dành cho khách hàng!')
      return
    }

    if (!maKh) {
      alert('Không tìm thấy thông tin khách hàng!')
      return
    }

    try {
      const response = await fetch(`${GIO_HANG_API}/them`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          maKh: maKh,
          maSp: maSp,
          soLuong: 1
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Thêm vào giỏ hàng thất bại!')
        return
      }

      setCartCount((prev) => prev + 1)
      alert('Đã thêm sản phẩm vào giỏ hàng!')
    } catch (error) {
      console.error('Lỗi thêm giỏ hàng:', error)
      alert('Không thể kết nối đến máy chủ!')
    }
  }

  const filteredProducts = products.filter((p) => {
    const tenSP = (p.tenSP || '').toLowerCase()
    const matchName = tenSP.includes(keyword.toLowerCase())
    const matchCategory =
      category === 'Tất cả' || p.danhMuc === category

    return matchName && matchCategory
  })

  const chonDanhMuc = (tenDanhMuc) => {
    setCategory(tenDanhMuc)
    setMenuOpen(false)

    document.getElementById('san-pham')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  const iconDanhMuc = (danhMuc) => {
    if (danhMuc === 'Thức ăn') return '🥣'
    if (danhMuc === 'Đồ chơi') return '🎾'
    if (danhMuc === 'Phụ kiện') return '🦴'
    if (danhMuc === 'Vệ sinh & chăm sóc') return '🧼'
    return '🐾'
  }

  const vaiTro = taiKhoan?.vaiTro

  const tenVaiTro = {
    Admin: 'Quản trị viên',
    NhanVien: 'Nhân viên SenPetopia',
    KhachHang: 'Khách hàng SenPetopia',
  }

  return (
    <div
      className="customer-page"
      style={{
        backgroundImage: "url('/images/background-home.png')",
        backgroundSize: '100% auto',
        backgroundPosition: 'center top',
        backgroundRepeat: 'repeat-y',
        backgroundAttachment: 'fixed',
      }}
    >

      {/* HEADER */}
      <header className="customer-header">

        <a href="/" className="customer-brand">
          <span>🐾</span>
          <span>SenPetopia</span>
        </a>

        {/* TÌM KIẾM */}
        <div className="customer-header-search-wrapper">
          <input
            className="customer-header-search"
            type="search"
            placeholder="🔍 Tìm kiếm sản phẩm..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                document.getElementById('san-pham')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
              }
            }}
          />
        </div>

        {/* MENU ĐIỀU HƯỚNG */}
        <nav className="customer-nav">
          <a href="#trang-chu">Trang chủ</a>
          <a href="#danh-muc">Cửa hàng</a>
          <a
            href="#san-pham"
            onClick={() => setCategory('Tất cả')}
          >
            Sản phẩm
          </a>
        </nav>

        {/* LỜI CHÀO VÀ MENU BA GẠCH */}
        <div className="customer-actions">
          <span className="customer-greeting">
            Xin chào, {taiKhoan?.tenDangNhap || 'bạn'}
          </span>

          <div className="customer-menu-wrapper">
            <button
              className="customer-menu-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Mở menu"
            >
              {menuOpen ? '✕' : '☰'}
            </button>

            {menuOpen && (
              <>
                <div
                  className="customer-menu-overlay"
                  onClick={() => setMenuOpen(false)}
                />

                <div className="customer-dropdown">
                  {/* THÔNG TIN TÀI KHOẢN */}
                  <div className="customer-menu-user">
                    <div className="customer-user-avatar">🐶</div>

                    <div>
                      <strong>
                        {taiKhoan?.tenDangNhap || 'Khách tham quan'}
                      </strong>
                      <span>
                        {taiKhoan
                          ? tenVaiTro[vaiTro] || vaiTro
                          : 'Chào mừng đến SenPetopia'}
                      </span>
                    </div>
                  </div>

                  {/* CHỨC NĂNG KHI CHƯA ĐĂNG NHẬP */}
                  {!taiKhoan && (
                    <button onClick={() => {
                      setMenuOpen(false)
                      navigate('/dang-nhap')
                    }}>
                      🔐 Đăng nhập
                    </button>
                  )}

                  {/* CHỨC NĂNG ADMIN */}
                  {vaiTro === 'Admin' && (
                    <>
                      <button onClick={() => {
                        setMenuOpen(false)
                        navigate('/quan-ly-tai-khoan')
                      }}>
                        👥 Quản lý tài khoản
                      </button>

                      <button onClick={() => {
                        setMenuOpen(false)
                        navigate('/quan-ly-san-pham')
                      }}>
                        📦 Quản lý sản phẩm
                      </button>

                      <button onClick={() => {
                        setMenuOpen(false)
                        navigate('/quan-ly-don-hang')
                      }}>
                        📋 Quản lý đơn hàng
                      </button>
                    </>
                  )}

                  {/* CHỨC NĂNG NHÂN VIÊN */}
                  {vaiTro === 'NhanVien' && (
                    <>
                      <button onClick={() => {
                        setMenuOpen(false)
                        navigate('/quan-ly-san-pham')
                      }}>
                        📦 Quản lý sản phẩm
                      </button>

                      <button onClick={() => {
                        setMenuOpen(false)
                        navigate('/admin/don-hang')
                      }}>
                        📋 Quản lý đơn hàng
                      </button>
                    </>
                  )}

                  {/* CHỨC NĂNG KHÁCH HÀNG */}
                  {vaiTro === 'KhachHang' && (
                    <>
                      <button onClick={() => {
                        setMenuOpen(false)
                        navigate('/don-hang')
                      }}>
                        📦 Đơn hàng của tôi
                      </button>

                      <button onClick={() => {
                        setMenuOpen(false)
                        navigate('/gio-hang')
                      }}>
                        🛒 Giỏ hàng ({cartCount})
                      </button>
                    </>
                  )}

                  {/* THÔNG TIN CÁ NHÂN */}
                  {taiKhoan && (
                    <button onClick={() => {
                      setMenuOpen(false)
                      navigate('/thong-tin-ca-nhan')
                    }}>
                      👤 Thông tin cá nhân
                    </button>
                  )}

                  {/* ĐĂNG XUẤT */}
                  {taiKhoan && (
                    <button
                      className="customer-logout"
                      onClick={dangXuat}
                    >
                      🚪 Đăng xuất
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

      </header>

      <main>

        {/* BANNER */}
        <section
          className="customer-hero"
          id="trang-chu"
          style={{
            backgroundImage: "url('/images/background-home.webp')",
            backgroundSize: '100% 100%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            minHeight: '520px',
          }}
        >
          <div className="customer-hero-text">
            <span className="customer-eyebrow">
            </span>

            <h1>
              Thế giới mua sắm
              <br />
              dành cho <span>bé cưng!</span>
            </h1>

            <p>
              Xin chào {taiKhoan?.tenDangNhap || 'bạn'}!
              Cùng khám phá những sản phẩm chất lượng,
              đáng yêu dành riêng cho người bạn bốn chân của bạn.
            </p>

            <button
              className="customer-primary-btn"
              onClick={() => chonDanhMuc('Tất cả')}
            >
              Mua sắm ngay <span>→</span>
            </button>

            <div className="customer-hero-note">
              ❤️ Chăm sóc bé yêu bằng những điều tốt nhất
            </div>
          </div>
        </section>

        {/* THÔNG ĐIỆP CỬA HÀNG */}
        <section className="customer-benefits">

          <div>
            🚚
            <span>
              <strong>Mua sắm tiện lợi</strong>
              <small>Dễ dàng tìm sản phẩm</small>
            </span>
          </div>

          <div>
            🐾
            <span>
              <strong>Đa dạng sản phẩm</strong>
              <small>Dành cho mọi bé cưng</small>
            </span>
          </div>

          <div>
            ❤️
            <span>
              <strong>Chăm sóc yêu thương</strong>
              <small>Đồng hành cùng thú cưng</small>
            </span>
          </div>

        </section>

        {/* DANH MỤC */}
        <section className="customer-section" id="danh-muc">

          <div className="customer-heading">
            <span>KHÁM PHÁ CỬA HÀNG</span>
            <h2>Mua sắm theo danh mục</h2>
            <p>
              Tất cả những gì bé cưng cần đều có tại SenPetopia.
            </p>
          </div>

          <div className="customer-categories">
            {CATEGORIES.map((c) => (
              <button
                key={c.name}
                className={`customer-category ${
                  category === c.name ? 'active' : ''
                }`}
                onClick={() => chonDanhMuc(c.name)}
              >
                <img
                  className="customer-category-image"
                  src={c.image}
                  alt={c.name}
                />

                <strong>{c.name}</strong>
                <small>{c.description}</small>
              </button>
            ))}
          </div>

        </section>

        {/* SẢN PHẨM */}
        <section
          className="customer-section customer-product-section"
          id="san-pham"
        >

          <div className="customer-heading">
            <span>GIAN HÀNG SENPETOPIA</span>
            <h2>Sản phẩm nổi bật</h2>
            <p>
              Lựa chọn những món đồ phù hợp nhất cho bé yêu.
            </p>

            {keyword.trim() !== '' && (
              <p className="customer-search-result-text">
                🔍 Kết quả tìm kiếm cho: "{keyword}"
              </p>
            )}
          </div>

          <div className="customer-product-tools">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Tất cả">Tất cả danh mục</option>

              {CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {loading && (
            <p className="customer-status">
              Đang tải sản phẩm...
            </p>
          )}

          {error && (
            <p className="customer-error">{error}</p>
          )}

          {!loading && !error && (
            <>
              <div className="customer-product-result">
                <span>
                  Hiển thị {filteredProducts.length} sản phẩm
                </span>

                <span>🐾 SenPetopia Shop</span>
              </div>

              <div className="customer-products">

                {filteredProducts.map((p) => (
                  <article
                    className="customer-product-card"
                    key={p.maSP}
                  >
                    <div className="customer-product-image">
                      {p.hinhAnh ? (
                        <img
                          src={p.hinhAnh}
                          alt={p.tenSP}
                          className="customer-product-real-image"
                        />
                      ) : (
                        <span>{iconDanhMuc(p.danhMuc)}</span>
                      )}

                      <small>{p.danhMuc}</small>
                    </div>

                    <div className="customer-product-info">
                      <h3>{p.tenSP}</h3>

                      <strong className="customer-product-price">
                        {money(p.giaBan)}
                      </strong>

                      <div className="customer-product-bottom">
                        <span>
                          {p.soLuongTon > 0
                            ? `Còn ${p.soLuongTon} sản phẩm`
                            : 'Hết hàng'}
                        </span>

                        <button
                          disabled={p.soLuongTon <= 0}
                          onClick={() => themVaoGioHang(p.maSP)}
                        >
                          {p.soLuongTon > 0
                            ? 'Mua ngay →'
                            : 'Hết hàng'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}

              </div>

              {filteredProducts.length === 0 && (
                <p className="customer-status">
                  Không tìm thấy sản phẩm phù hợp.
                </p>
              )}
            </>
          )}

        </section>

        {/* BANNER CUỐI TRANG */}
        <section className="customer-promo">

          <div>
            <span>🐶 🐱</span>

            <h2>Bé cưng xứng đáng được yêu thương!</h2>

            <p>
              Khám phá ngay những sản phẩm thú cưng tại SenPetopia.
            </p>
          </div>

          <button onClick={() => chonDanhMuc('Tất cả')}>
            Khám phá cửa hàng →
          </button>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="customer-footer">
        <strong>🐾 SenPetopia</strong>

        <p>
          Cửa hàng sản phẩm và phụ kiện dành cho thú cưng.
        </p>

        <p>
          © {new Date().getFullYear()} SenPetopia. All rights reserved.
        </p>
      </footer>

    </div>
  )
}
