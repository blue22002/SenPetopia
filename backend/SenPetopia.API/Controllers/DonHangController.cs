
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

        // Admin lấy danh sách tất cả đơn hàng
        [HttpGet]
        public async Task<IActionResult> LayTatCaDonHang()
        {
            var donHangs = await _context.DonHangs
                .OrderByDescending(x => x.NgayDat)
                .ToListAsync();

            return Ok(donHangs);
        }

        // Admin cập nhật trạng thái đơn hàng
        [HttpPut("{maDh}/trang-thai")]
        public async Task<IActionResult> CapNhatTrangThai(
            string maDh,
            [FromBody] string trangThai)
        {
            var donHang = await _context.DonHangs
                .FirstOrDefaultAsync(x => x.MaDh == maDh);

            if (donHang == null)
                return NotFound(new { message = "Không tìm thấy đơn hàng" });

            donHang.TrangThai = trangThai;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật trạng thái thành công" });
        }

        // Lấy danh sách đơn hàng của khách hàng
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
                    x.GhiChu
                })
                .ToListAsync();

            return Ok(donHangs);
        }

        // Khách hàng đặt hàng
        [HttpPost("dat-hang")]
        public async Task<IActionResult> DatHang([FromBody] DatHangRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.MaKh))
                return BadRequest(new { message = "Thiếu mã khách hàng" });

            if (string.IsNullOrWhiteSpace(request.DiaChiGiaoHang))
                return BadRequest(new { message = "Thiếu địa chỉ giao hàng" });

            if (request.PhiGiaoHang < 0)
                return BadRequest(new { message = "Phí giao hàng không hợp lệ" });

            if (request.PhuongThuc != "cod" &&
                request.PhuongThuc != "chuyenKhoan")
                return BadRequest(new { message = "Phương thức thanh toán không hợp lệ" });

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                // Tìm giỏ hàng của khách
                var gioHang = await _context.GioHangs
                    .FirstOrDefaultAsync(x => x.MaKh == request.MaKh);

                if (gioHang == null)
                    return BadRequest(new { message = "Không tìm thấy giỏ hàng" });

                // Lấy chi tiết giỏ hàng
                var chiTietGioHang = await _context.ChiTietGioHangs
                    .Where(x => x.MaGh == gioHang.MaGh)
                    .ToListAsync();

                if (!chiTietGioHang.Any())
                    return BadRequest(new { message = "Giỏ hàng đang trống" });

                decimal tongTienHang = 0;

                var chiTietDonHangMoi = new List<ChiTietDonHang>();

                foreach (var item in chiTietGioHang)
                {
                    var sanPham = await _context.SanPhams
                        .FirstOrDefaultAsync(x => x.MaSp == item.MaSp);

                    if (sanPham == null || !sanPham.TrangThai)
                        return BadRequest(new
                        {
                            message = $"Sản phẩm {item.MaSp} không còn kinh doanh"
                        });

                    if (item.SoLuong <= 0)
                        return BadRequest(new
                        {
                            message = $"Số lượng sản phẩm {sanPham.TenSp} không hợp lệ"
                        });

                    if (sanPham.SoLuongTon < item.SoLuong)
                        return BadRequest(new
                        {
                            message = $"Sản phẩm {sanPham.TenSp} không đủ tồn kho"
                        });

                    tongTienHang += sanPham.GiaBan * item.SoLuong;

                    chiTietDonHangMoi.Add(new ChiTietDonHang
                    {
                        MaSp = sanPham.MaSp,
                        SoLuong = item.SoLuong,
                        DonGia = sanPham.GiaBan
                    });

                    // Trừ tồn kho
                    sanPham.SoLuongTon -= item.SoLuong;
                }

                // Tổng thanh toán = tiền hàng + phí giao hàng
                decimal tongThanhToan =
                    tongTienHang + request.PhiGiaoHang;

                // Tạo mã đơn hàng
                string maDh = "DH" + Guid.NewGuid()
                    .ToString("N")[..10].ToUpper();

                // Tạo đơn hàng
                var donHang = new DonHang
                {
                    MaDh = maDh,
                    MaKh = request.MaKh,
                    MaNv = null,
                    NgayDat = DateTime.UtcNow,
                    DiaChiGiaoHang = request.DiaChiGiaoHang,
                    TongTien = tongThanhToan,
                    TrangThai = "ChoXacNhan",
                    GhiChu = request.GhiChu
                };

                _context.DonHangs.Add(donHang);

                // Gán mã đơn hàng cho chi tiết
                foreach (var item in chiTietDonHangMoi)
                {
                    item.MaDh = maDh;
                }

                _context.ChiTietDonHangs.AddRange(chiTietDonHangMoi);

                // Tạo thông tin thanh toán
                var thanhToan = new ThanhToan
                {
                    MaTt = "TT" + Guid.NewGuid()
                        .ToString("N")[..10].ToUpper(),
                    MaDh = maDh,
                    PhuongThuc = request.PhuongThuc,
                    SoTien = tongThanhToan,
                    TrangThai = "ChoThanhToan",
                    MaGiaoDich = null,
                    NgayThanhToan = null
                };

                _context.ThanhToans.Add(thanhToan);

                // Xóa chi tiết giỏ hàng sau khi đặt thành công
                _context.ChiTietGioHangs.RemoveRange(chiTietGioHang);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Đặt hàng thành công",
                    maDh = maDh,
                    tongTienHang = tongTienHang,
                    phiGiaoHang = request.PhiGiaoHang,
                    tongThanhToan = tongThanhToan,
                    trangThaiDonHang = "ChoXacNhan",
                    trangThaiThanhToan = "ChoThanhToan"
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "Đặt hàng thất bại",
                    error = ex.Message
                });
            }
        }
    }

    // Dữ liệu frontend gửi lên khi đặt hàng
    public class DatHangRequest
    {
        public string MaKh { get; set; } = string.Empty;
        public string DiaChiGiaoHang { get; set; } = string.Empty;
        public decimal PhiGiaoHang { get; set; }
        public string PhuongThuc { get; set; } = string.Empty;
        public string? GhiChu { get; set; }
    }
}
