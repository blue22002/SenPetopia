
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SenPetopia.API.Data;
using SenPetopia.API.Models;

namespace SenPetopia.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DonHangController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DonHangController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. KHÁCH HÀNG: LẤY DANH SÁCH ĐƠN HÀNG VÀ CHI TIẾT
        [HttpGet("khach-hang/{maKh}")]
        public async Task<IActionResult> LayDonHangCuaKhachHang(string maKh)
        {
            var donHangs = await _context.DonHangs
                .Where(x => x.MaKh == maKh)
                .OrderByDescending(x => x.NgayDat)
                .Select(x => new
                {
                    x.MaDh,
                    x.NgayDat,
                    x.DiaChiGiaoHang,
                    x.TongTien,
                    x.TrangThai,
                    x.GhiChu,

                    ThanhToan = _context.ThanhToans
                        .Where(tt => tt.MaDh == x.MaDh)
                        .Select(tt => new
                        {
                            tt.PhuongThuc,
                            tt.SoTien,
                            tt.TrangThai,
                            tt.NgayThanhToan
                        })
                        .FirstOrDefault(),

                    ChiTiet = (
                        from ct in _context.ChiTietDonHangs
                        join sp in _context.SanPhams
                            on ct.MaSp equals sp.MaSp
                        where ct.MaDh == x.MaDh
                        select new
                        {
                            ct.MaSp,
                            sp.TenSp,
                            ct.SoLuong,
                            ct.DonGia,
                            ThanhTien = ct.SoLuong * ct.DonGia
                        }
                    ).ToList()
                })
                .ToListAsync();

            return Ok(donHangs);
        }

        // 2. ADMIN: LẤY TẤT CẢ ĐƠN HÀNG
        [HttpGet("admin")]
        public async Task<IActionResult> LayTatCaDonHang()
        {
            var donHangs = await (
                from dh in _context.DonHangs
                join kh in _context.KhachHangs
                    on dh.MaKh equals kh.MaKh
                orderby dh.NgayDat descending
                select new
                {
                    dh.MaDh,
                    dh.MaKh,
                    kh.HoTen,
                    kh.Sdt,
                    dh.NgayDat,
                    dh.DiaChiGiaoHang,
                    dh.TongTien,
                    dh.TrangThai,
                    dh.GhiChu,

                    ThanhToan = _context.ThanhToans
                        .Where(tt => tt.MaDh == dh.MaDh)
                        .Select(tt => new
                        {
                            tt.PhuongThuc,
                            tt.SoTien,
                            tt.TrangThai,
                            tt.MaGiaoDich,
                            tt.NgayThanhToan
                        })
                        .FirstOrDefault(),

                    ChiTiet = (
                        from ct in _context.ChiTietDonHangs
                        join sp in _context.SanPhams
                            on ct.MaSp equals sp.MaSp
                        where ct.MaDh == dh.MaDh
                        select new
                        {
                            ct.MaSp,
                            sp.TenSp,
                            sp.HinhAnh,
                            ct.SoLuong,
                            ct.DonGia,
                            ThanhTien = ct.SoLuong * ct.DonGia
                        }
                    ).ToList()
                }
            ).ToListAsync();

            return Ok(donHangs);
        }

        // 3. ADMIN: CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
        [HttpPut("cap-nhat-trang-thai/{maDh}")]
        public async Task<IActionResult> CapNhatTrangThai(
            string maDh,
            [FromBody] CapNhatTrangThaiRequest request)
        {
            var cacTrangThaiHopLe = new[]
            {
                "ChoXacNhan",
                "DangGiao",
                "HoanThanh",
                "DaHuy"
            };

            if (string.IsNullOrWhiteSpace(request.TrangThai) ||
                !cacTrangThaiHopLe.Contains(request.TrangThai))
            {
                return BadRequest(new
                {
                    message = "Trạng thái đơn hàng không hợp lệ."
                });
            }

            var donHang = await _context.DonHangs
                .FirstOrDefaultAsync(x => x.MaDh == maDh);

            if (donHang == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy đơn hàng."
                });
            }

            if (donHang.TrangThai == "DaHuy" &&
                request.TrangThai != "DaHuy")
            {
                return BadRequest(new
                {
                    message = "Đơn hàng đã hủy không thể chuyển sang trạng thái khác."
                });
            }

            // Cập nhật trạng thái đơn hàng
            donHang.TrangThai = request.TrangThai;

            // Khi đơn hàng hoàn thành, cập nhật trạng thái thanh toán
            if (request.TrangThai == "HoanThanh")
            {
                var thanhToan = await _context.ThanhToans
                    .FirstOrDefaultAsync(x => x.MaDh == maDh);

                if (thanhToan == null)
                {
                    return BadRequest(new
                    {
                        message = "Không tìm thấy thông tin thanh toán của đơn hàng."
                    });
                }

                thanhToan.TrangThai = "DaThanhToan";

                if (thanhToan.NgayThanhToan == null)
                {
                    thanhToan.NgayThanhToan = DateTime.UtcNow;
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = request.TrangThai == "HoanThanh"
                    ? "Đơn hàng đã hoàn thành và thanh toán đã được cập nhật."
                    : "Cập nhật trạng thái đơn hàng thành công.",

                maDh = donHang.MaDh,
                trangThai = donHang.TrangThai
            });
        }

        // 4. ADMIN: XÁC NHẬN THANH TOÁN CHUYỂN KHOẢN
        [HttpPut("xac-nhan-thanh-toan/{maDh}")]
        public async Task<IActionResult> XacNhanThanhToan(string maDh)
        {
            var donHang = await _context.DonHangs
                .FirstOrDefaultAsync(x => x.MaDh == maDh);

            if (donHang == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy đơn hàng."
                });
            }

            var thanhToan = await _context.ThanhToans
                .FirstOrDefaultAsync(x => x.MaDh == maDh);

            if (thanhToan == null)
            {
                return NotFound(new
                {
                    message = "Không tìm thấy thông tin thanh toán."
                });
            }

            if (thanhToan.PhuongThuc != "ChuyenKhoan")
            {
                return BadRequest(new
                {
                    message = "Đơn hàng không sử dụng phương thức chuyển khoản."
                });
            }

            if (thanhToan.TrangThai == "DaThanhToan")
            {
                return BadRequest(new
                {
                    message = "Đơn hàng đã được xác nhận thanh toán."
                });
            }

            if (donHang.TrangThai == "DaHuy")
            {
                return BadRequest(new
                {
                    message = "Không thể xác nhận thanh toán đơn đã hủy."
                });
            }

            thanhToan.TrangThai = "DaThanhToan";
            thanhToan.NgayThanhToan = DateTime.UtcNow;

            donHang.TrangThai = "DangGiao";

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Xác nhận thanh toán thành công. Đơn hàng đang giao.",
                maDh = maDh,
                trangThaiThanhToan = thanhToan.TrangThai,
                trangThaiDonHang = donHang.TrangThai
            });
        }

        // 5. KHÁCH HÀNG: ĐẶT HÀNG
        [HttpPost("dat-hang")]
        public async Task<IActionResult> DatHang(
            [FromBody] DatHangRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.MaKh) ||
                string.IsNullOrWhiteSpace(request.DiaChiGiaoHang))
            {
                return BadRequest(new
                {
                    message = "Thông tin đặt hàng không hợp lệ."
                });
            }

            if (request.PhiGiaoHang < 0)
            {
                return BadRequest(new
                {
                    message = "Phí giao hàng không hợp lệ."
                });
            }

            if (request.PhuongThuc != "COD" &&
                request.PhuongThuc != "ChuyenKhoan")
            {
                return BadRequest(new
                {
                    message = "Phương thức thanh toán không hợp lệ."
                });
            }

            if (request.PhuongThuc == "ChuyenKhoan" &&
                !request.DaBaoChuyenKhoan)
            {
                return BadRequest(new
                {
                    message = "Vui lòng xác nhận đã chuyển khoản."
                });
            }

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                var khachHang = await _context.KhachHangs
                    .FirstOrDefaultAsync(x => x.MaKh == request.MaKh);

                if (khachHang == null)
                {
                    return NotFound(new
                    {
                        message = "Không tìm thấy khách hàng."
                    });
                }

                var gioHang = await _context.GioHangs
                    .FirstOrDefaultAsync(x => x.MaKh == request.MaKh);

                if (gioHang == null)
                {
                    return BadRequest(new
                    {
                        message = "Giỏ hàng đang trống."
                    });
                }

                var chiTietGioHang = await _context.ChiTietGioHangs
                    .Where(x => x.MaGh == gioHang.MaGh)
                    .ToListAsync();

                if (chiTietGioHang.Count == 0)
                {
                    return BadRequest(new
                    {
                        message = "Giỏ hàng đang trống."
                    });
                }

                decimal tongTienHang = 0;

                var chiTietDonHang = new List<ChiTietDonHang>();

                foreach (var item in chiTietGioHang)
                {
                    var sanPham = await _context.SanPhams
                        .FirstOrDefaultAsync(x => x.MaSp == item.MaSp);

                    if (sanPham == null)
                    {
                        return BadRequest(new
                        {
                            message = "Có sản phẩm không còn tồn tại."
                        });
                    }

                    if (item.SoLuong <= 0 ||
                        item.SoLuong > sanPham.SoLuongTon)
                    {
                        return BadRequest(new
                        {
                            message = $"Sản phẩm {sanPham.TenSp} không đủ tồn kho."
                        });
                    }

                    tongTienHang += sanPham.GiaBan * item.SoLuong;

                    chiTietDonHang.Add(new ChiTietDonHang
                    {
                        MaSp = item.MaSp,
                        SoLuong = item.SoLuong,
                        DonGia = sanPham.GiaBan
                    });

                    sanPham.SoLuongTon -= item.SoLuong;
                    sanPham.SoLuongBan += item.SoLuong;
                }

                decimal tongThanhToan =
                    tongTienHang + request.PhiGiaoHang;

                string maDh =
                    "DH" + Guid.NewGuid().ToString("N")[..10];

                string maTt =
                    "TT" + Guid.NewGuid().ToString("N")[..10];

                var donHang = new DonHang
                {
                    MaDh = maDh,
                    MaKh = request.MaKh,
                    NgayDat = DateTime.UtcNow,
                    DiaChiGiaoHang = request.DiaChiGiaoHang,
                    TongTien = tongThanhToan,
                    TrangThai = "ChoXacNhan",
                    GhiChu = request.GhiChu
                };

                _context.DonHangs.Add(donHang);

                foreach (var item in chiTietDonHang)
                {
                    item.MaDh = maDh;
                }

                _context.ChiTietDonHangs.AddRange(chiTietDonHang);

                var thanhToan = new ThanhToan
                {
                    MaTt = maTt,
                    MaDh = maDh,
                    PhuongThuc = request.PhuongThuc,
                    SoTien = tongThanhToan,
                    TrangThai = request.PhuongThuc == "ChuyenKhoan"
                        ? "DaBaoChuyenKhoan"
                        : "ChoThanhToan",
                    MaGiaoDich = null,
                    NgayThanhToan = null
                };

                _context.ThanhToans.Add(thanhToan);

                _context.ChiTietGioHangs.RemoveRange(chiTietGioHang);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Đặt hàng thành công!",
                    maDh = maDh,
                    tongTienHang = tongTienHang,
                    phiGiaoHang = request.PhiGiaoHang,
                    tongThanhToan = tongThanhToan,
                    phuongThuc = request.PhuongThuc,
                    trangThaiThanhToan = thanhToan.TrangThai
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "Đặt hàng thất bại.",
                    error = ex.Message
                });
            }
        }
    }

    public class DatHangRequest
    {
        public string MaKh { get; set; } = string.Empty;
        public string DiaChiGiaoHang { get; set; } = string.Empty;
        public decimal PhiGiaoHang { get; set; }
        public string PhuongThuc { get; set; } = string.Empty;
        public string GhiChu { get; set; } = string.Empty;
        public bool DaBaoChuyenKhoan { get; set; }
    }

    public class CapNhatTrangThaiRequest
    {
        public string TrangThai { get; set; } = string.Empty;
    }
}
