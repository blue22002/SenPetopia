
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SenPetopia.API.Data;
using SenPetopia.API.Models;

namespace SenPetopia.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GioHangController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public GioHangController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Lấy giỏ hàng
        [HttpGet("{maKh}")]
        public async Task<IActionResult> GetGioHang(string maKh)
        {
            var gioHang = await _context.GioHangs
                .FirstOrDefaultAsync(g => g.MaKh == maKh);

            if (gioHang == null)
                return Ok(new List<object>());

            var chiTiet = await (
                from ct in _context.ChiTietGioHangs
                join sp in _context.SanPhams
                    on ct.MaSp equals sp.MaSp
                where ct.MaGh == gioHang.MaGh
                select new
                {
                    maGh = gioHang.MaGh,
                    maSp = sp.MaSp,
                    tenSP = sp.TenSp,
                    giaBan = sp.GiaBan,
                    hinhAnh = sp.HinhAnh,
                    soLuong = ct.SoLuong,
                    soLuongTon = sp.SoLuongTon,
                    thanhTien = sp.GiaBan * ct.SoLuong
                }
            ).ToListAsync();

            return Ok(chiTiet);
        }

        // Thêm sản phẩm vào giỏ
        [HttpPost("them")]
        public async Task<IActionResult> ThemVaoGio(
            [FromBody] ThemGioHangRequest request)
        {
            if (request.SoLuong <= 0)
                return BadRequest(new { message = "Số lượng không hợp lệ." });

            var khachHang = await _context.KhachHangs
                .FirstOrDefaultAsync(k => k.MaKh == request.MaKh);

            if (khachHang == null)
                return NotFound(new { message = "Không tìm thấy khách hàng." });

            var sanPham = await _context.SanPhams
                .FirstOrDefaultAsync(s => s.MaSp == request.MaSp);

            if (sanPham == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm." });

            var gioHang = await _context.GioHangs
                .FirstOrDefaultAsync(g => g.MaKh == request.MaKh);

            if (gioHang == null)
            {
                gioHang = new GioHang
                {
                    MaGh = "GH" + Guid.NewGuid().ToString("N")[..10],
                    MaKh = request.MaKh,
                    NgayTao = DateTime.UtcNow
                };

                _context.GioHangs.Add(gioHang);
                await _context.SaveChangesAsync();
            }

            var chiTiet = await _context.ChiTietGioHangs
                .FirstOrDefaultAsync(ct =>
                    ct.MaGh == gioHang.MaGh &&
                    ct.MaSp == request.MaSp);

            int soLuongMoi = (chiTiet?.SoLuong ?? 0) + request.SoLuong;

            if (soLuongMoi > sanPham.SoLuongTon)
                return BadRequest(new { message = "Số lượng vượt quá tồn kho." });
            int sldaban = 0;
            sldaban =  sanPham.SoLuongTon - soLuongMoi;

            if (chiTiet == null)
            {
                chiTiet = new ChiTietGioHang
                {
                    MaGh = gioHang.MaGh,
                    MaSp = request.MaSp,
                    SoLuong = request.SoLuong
                };

                _context.ChiTietGioHangs.Add(chiTiet);
            }
            else
            {
                chiTiet.SoLuong = soLuongMoi;
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã thêm sản phẩm vào giỏ hàng!" });
        }

        // Cập nhật số lượng
        [HttpPut("cap-nhat/{maGh}/{maSp}")]
        public async Task<IActionResult> CapNhat(
            string maGh,
            string maSp,
            [FromBody] CapNhatGioHangRequest request)
        {
            if (request.SoLuong <= 0)
                return BadRequest(new { message = "Số lượng không hợp lệ." });

            var chiTiet = await _context.ChiTietGioHangs
                .FirstOrDefaultAsync(ct =>
                    ct.MaGh == maGh && ct.MaSp == maSp);

            if (chiTiet == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm trong giỏ." });

            var sanPham = await _context.SanPhams
                .FirstOrDefaultAsync(s => s.MaSp == maSp);

            if (sanPham == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm." });

            if (request.SoLuong > sanPham.SoLuongTon)
                return BadRequest(new { message = "Số lượng vượt quá tồn kho." });

            chiTiet.SoLuong = request.SoLuong;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật giỏ hàng thành công!" });
        }

        // Xóa sản phẩm khỏi giỏ
        [HttpDelete("xoa/{maGh}/{maSp}")]
        public async Task<IActionResult> Xoa(string maGh, string maSp)
        {
            var chiTiet = await _context.ChiTietGioHangs
                .FirstOrDefaultAsync(ct =>
                    ct.MaGh == maGh && ct.MaSp == maSp);

            if (chiTiet == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm trong giỏ." });

            _context.ChiTietGioHangs.Remove(chiTiet);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã xóa sản phẩm khỏi giỏ hàng!" });
        }


        // Thanh toán COD - Tạo đơn hàng
        [HttpPost("thanh-toan/{maKh}")]
        public async Task<IActionResult> ThanhToan(string maKh)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                // 1. Lấy giỏ hàng
                var gioHang = await _context.GioHangs
                    .FirstOrDefaultAsync(g => g.MaKh == maKh);

                if (gioHang == null)
                    return BadRequest(new { message = "Giỏ hàng đang trống." });

                var chiTiet = await _context.ChiTietGioHangs
                    .Where(ct => ct.MaGh == gioHang.MaGh)
                    .ToListAsync();

                if (chiTiet.Count == 0)
                    return BadRequest(new { message = "Giỏ hàng đang trống." });

                // 2. Lấy địa chỉ giao hàng mặc định
                var diaChi = await _context.DiaChiGiaoHang
                    .FirstOrDefaultAsync(x =>
                        x.MaKh == maKh && x.LaMacDinh);

                if (diaChi == null)
                    return BadRequest(new
                    {
                        message = "Bạn chưa có địa chỉ giao hàng mặc định."
                    });

                // 3. Kiểm tra tồn kho và tính tổng tiền
                decimal tongTien = 0;

                var chiTietDonHang = new List<ChiTietDonHang>();

                foreach (var item in chiTiet)
                {
                    var sanPham = await _context.SanPhams
                        .FirstOrDefaultAsync(s => s.MaSp == item.MaSp);

                    if (sanPham == null)
                        return BadRequest(new
                        {
                            message = "Có sản phẩm không còn tồn tại."
                        });

                    if (item.SoLuong > sanPham.SoLuongTon)
                        return BadRequest(new
                        {
                            message = $"Sản phẩm {sanPham.TenSp} không đủ tồn kho."
                        });

                    tongTien += sanPham.GiaBan * item.SoLuong;

                    chiTietDonHang.Add(new ChiTietDonHang
                    {
                        MaSp = item.MaSp,
                        SoLuong = item.SoLuong,
                        DonGia = sanPham.GiaBan
                    });

                    // Trừ tồn kho
                    sanPham.SoLuongTon -= item.SoLuong;
                }

                // 4. Tạo đơn hàng
                string maDh = "DH" + Guid.NewGuid().ToString("N")[..10];

                var donHang = new DonHang
                {
                    MaDh = maDh,
                    MaKh = maKh,
                    NgayDat = DateTime.UtcNow,
                    DiaChiGiaoHang =
                        $"{diaChi.HoTenNguoiNhan} - {diaChi.SdtNguoiNhan} - {diaChi.DiaChiChiTiet}",
                    TongTien = tongTien,
                    TrangThai = "ChoXacNhan",
                    GhiChu = "Thanh toán khi nhận hàng (COD)"
                };

                _context.DonHangs.Add(donHang);

                // 5. Lưu chi tiết đơn hàng
                foreach (var item in chiTietDonHang)
                {
                    item.MaDh = maDh;
                }

                _context.ChiTietDonHangs.AddRange(chiTietDonHang);

                // 6. Tạo thông tin thanh toán COD
                var thanhToan = new ThanhToan
                {
                    MaTt = "TT" + Guid.NewGuid().ToString("N")[..10],
                    MaDh = maDh,
                    PhuongThuc = "COD",
                    SoTien = tongTien,
                    TrangThai = "ChoThanhToan",
                    MaGiaoDich = null,
                    NgayThanhToan = null
                };

                _context.ThanhToans.Add(thanhToan);

                // 7. Xóa sản phẩm khỏi giỏ hàng
                _context.ChiTietGioHangs.RemoveRange(chiTiet);

                // 8. Lưu và xác nhận transaction
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Đặt hàng thành công! Bạn sẽ thanh toán khi nhận hàng.",
                    maDh = maDh,
                    tongTien = tongTien,
                    phuongThuc = "COD"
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

    public class ThemGioHangRequest
    {
        public string MaKh { get; set; } = string.Empty;
        public string MaSp { get; set; } = string.Empty;
        public int SoLuong { get; set; }
    }

    public class CapNhatGioHangRequest
    {
        public int SoLuong { get; set; }
    }
}
