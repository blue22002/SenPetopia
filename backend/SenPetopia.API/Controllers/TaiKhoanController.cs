using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SenPetopia.API.Data;
using SenPetopia.API.Models;

namespace SenPetopia.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TaiKhoanController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TaiKhoanController(ApplicationDbContext context)
        {
            _context = context;
        }

        public class DangNhapRequest
        {
            public string TenDangNhap { get; set; } = string.Empty;
            public string MatKhau { get; set; } = string.Empty;
        }

        [HttpPost("ma-hoa-mat-khau")]
        public IActionResult MaHoaMatKhau([FromBody] string matKhau)
        {
            var hash = BCrypt.Net.BCrypt.HashPassword(matKhau);
            return Ok(new { matKhauMaHoa = hash });
        }

        // ĐĂNG NHẬP
        [HttpPost("dang-nhap")]
        public async Task<IActionResult> DangNhap(
            [FromBody] DangNhapRequest request)
        {
            var taiKhoan = await _context.TaiKhoans
                .FirstOrDefaultAsync(x =>
                    x.TenDangNhap == request.TenDangNhap);

            if (taiKhoan == null)
            {
                return Unauthorized(new
                {
                    message = "Tên đăng nhập hoặc mật khẩu không đúng"
                });
            }

            if (!taiKhoan.TrangThai)
            {
                return BadRequest(new
                {
                    message = "Tài khoản đã bị khóa"
                });
            }

            bool hopLe = BCrypt.Net.BCrypt.Verify(
                request.MatKhau,
                taiKhoan.MatKhauMaHoa
            );

            if (!hopLe)
            {
                return Unauthorized(new
                {
                    message = "Tên đăng nhập hoặc mật khẩu không đúng"
                });
            }

            var khachHang = await _context.KhachHangs.FirstOrDefaultAsync(x => x.MaTk == taiKhoan.MaTk);
            return Ok(new
            {
                message = "Đăng nhập thành công",
                maTk = taiKhoan.MaTk,
                maKh = khachHang?.MaKh,
                tenDangNhap = taiKhoan.TenDangNhap,
                vaiTro = taiKhoan.VaiTro
            });
        }

        // LẤY THÔNG TIN TÀI KHOẢN
        [HttpGet("thong-tin/{maTk}")]
        public async Task<IActionResult> ThongTin(int maTk)
        {
            var taiKhoan = await _context.TaiKhoans
                .FirstOrDefaultAsync(x => x.MaTk == maTk);

            if (taiKhoan == null)
                return NotFound(new { message = "Không tìm thấy tài khoản" });

            return Ok(new
            {
                maTk = taiKhoan.MaTk,
                tenDangNhap = taiKhoan.TenDangNhap,
                email = taiKhoan.Email,
                vaiTro = taiKhoan.VaiTro,
                trangThai = taiKhoan.TrangThai,
                ngayTao = taiKhoan.NgayTao
            });
        }

        // DANH SÁCH TÀI KHOẢN
        [HttpGet("danh-sach")]
        public async Task<IActionResult> DanhSach()
        {
            var danhSach = await _context.TaiKhoans
                .Select(x => new
                {
                    maTk = x.MaTk,
                    tenDangNhap = x.TenDangNhap,
                    email = x.Email,
                    vaiTro = x.VaiTro,
                    trangThai = x.TrangThai,
                    ngayTao = x.NgayTao
                })
                .ToListAsync();

            return Ok(danhSach);
        }

        public class TaoTaiKhoanRequest
        {
            public string TenDangNhap { get; set; } = string.Empty;
            public string MatKhau { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
            public string VaiTro { get; set; } = string.Empty;
        }

        // TẠO TÀI KHOẢN
        [HttpPost("tao-moi")]
        public async Task<IActionResult> TaoMoi(
            [FromBody] TaoTaiKhoanRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.TenDangNhap) ||
                string.IsNullOrWhiteSpace(request.MatKhau) ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.VaiTro))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập đầy đủ thông tin"
                });
            }

            bool daTonTai = await _context.TaiKhoans.AnyAsync(
                x => x.TenDangNhap == request.TenDangNhap ||
                     x.Email == request.Email
            );

            if (daTonTai)
            {
                return BadRequest(new
                {
                    message = "Tên đăng nhập hoặc email đã tồn tại"
                });
            }

            var taiKhoan = new TaiKhoan
            {
                TenDangNhap = request.TenDangNhap,
                MatKhauMaHoa = BCrypt.Net.BCrypt.HashPassword(request.MatKhau),
                Email = request.Email,
                VaiTro = request.VaiTro,
                TrangThai = true,
                NgayTao = DateTime.UtcNow
            };

            _context.TaiKhoans.Add(taiKhoan);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Tạo tài khoản thành công",
                maTk = taiKhoan.MaTk
            });
        }
        public class DangKyRequest
        {
            public string TenDangNhap { get; set; } = string.Empty;
            public string MatKhau { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
        }

        // ĐĂNG KÝ KHÁCH HÀNG
        [HttpPost("dang-ky")]
        public async Task<IActionResult> DangKy(
            [FromBody] DangKyRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.TenDangNhap) ||
                string.IsNullOrWhiteSpace(request.MatKhau) ||
                string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập đầy đủ thông tin"
                });
            }

            if (request.MatKhau.Length < 6)
            {
                return BadRequest(new
                {
                    message = "Mật khẩu phải có ít nhất 6 ký tự"
                });
            }

            bool daTonTai = await _context.TaiKhoans.AnyAsync(
                x => x.TenDangNhap == request.TenDangNhap ||
                     x.Email == request.Email
            );

            if (daTonTai)
            {
                return BadRequest(new
                {
                    message = "Tên đăng nhập hoặc email đã tồn tại"
                });
            }

            var taiKhoan = new TaiKhoan
            {
                TenDangNhap = request.TenDangNhap,
                MatKhauMaHoa = BCrypt.Net.BCrypt.HashPassword(request.MatKhau),
                Email = request.Email,
                VaiTro = "KhachHang",
                TrangThai = true,
                NgayTao = DateTime.UtcNow
            };

            _context.TaiKhoans.Add(taiKhoan);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Đăng ký tài khoản thành công",
                maTk = taiKhoan.MaTk
            });
        }
        // KHÓA / MỞ KHÓA TÀI KHOẢN
        [HttpPut("doi-trang-thai/{maTk}")]
        public async Task<IActionResult> DoiTrangThai(int maTk)
        {
            var taiKhoan = await _context.TaiKhoans
                .FirstOrDefaultAsync(x => x.MaTk == maTk);

            if (taiKhoan == null)
                return NotFound(new { message = "Không tìm thấy tài khoản" });

            taiKhoan.TrangThai = !taiKhoan.TrangThai;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Đổi trạng thái thành công",
                trangThai = taiKhoan.TrangThai
            });
        }

        public class SuaTaiKhoanRequest
        {
            public string TenDangNhap { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
            public string VaiTro { get; set; } = string.Empty;
            public string MatKhauMoi { get; set; } = string.Empty;
        }

        // SỬA TÀI KHOẢN
        [HttpPut("sua/{maTk}")]
        public async Task<IActionResult> SuaTaiKhoan(
            int maTk,
            [FromBody] SuaTaiKhoanRequest request)
        {
            var taiKhoan = await _context.TaiKhoans
                .FirstOrDefaultAsync(x => x.MaTk == maTk);

            if (taiKhoan == null)
                return NotFound(new { message = "Không tìm thấy tài khoản" });

            if (string.IsNullOrWhiteSpace(request.TenDangNhap) ||
                string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.VaiTro))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập đầy đủ thông tin"
                });
            }

            bool trungThongTin = await _context.TaiKhoans.AnyAsync(
                x => x.MaTk != maTk &&
                (x.TenDangNhap == request.TenDangNhap ||
                 x.Email == request.Email)
            );

            if (trungThongTin)
            {
                return BadRequest(new
                {
                    message = "Tên đăng nhập hoặc email đã tồn tại"
                });
            }

            taiKhoan.TenDangNhap = request.TenDangNhap;
            taiKhoan.Email = request.Email;
            taiKhoan.VaiTro = request.VaiTro;

            if (!string.IsNullOrWhiteSpace(request.MatKhauMoi))
            {
                taiKhoan.MatKhauMaHoa =
                    BCrypt.Net.BCrypt.HashPassword(request.MatKhauMoi);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Cập nhật tài khoản thành công"
            });
        }

        public class DoiMatKhauRequest
        {
            public string MatKhauCu { get; set; } = string.Empty;
            public string MatKhauMoi { get; set; } = string.Empty;
        }

        // ĐỔI MẬT KHẨU
        [HttpPut("doi-mat-khau/{maTk}")]
        public async Task<IActionResult> DoiMatKhau(
            int maTk,
            [FromBody] DoiMatKhauRequest request)
        {
            var taiKhoan = await _context.TaiKhoans
                .FirstOrDefaultAsync(x => x.MaTk == maTk);

            if (taiKhoan == null)
                return NotFound(new { message = "Không tìm thấy tài khoản" });

            if (string.IsNullOrWhiteSpace(request.MatKhauCu) ||
                string.IsNullOrWhiteSpace(request.MatKhauMoi))
            {
                return BadRequest(new
                {
                    message = "Vui lòng nhập đầy đủ mật khẩu"
                });
            }

            if (!BCrypt.Net.BCrypt.Verify(
                request.MatKhauCu,
                taiKhoan.MatKhauMaHoa))
            {
                return BadRequest(new
                {
                    message = "Mật khẩu cũ không chính xác"
                });
            }

            taiKhoan.MatKhauMaHoa =
                BCrypt.Net.BCrypt.HashPassword(request.MatKhauMoi);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Đổi mật khẩu thành công"
            });
        }
    }
}