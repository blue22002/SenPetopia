
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SenPetopia.API.Data;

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
            {
                return NotFound(new { message = "Không tìm thấy đơn hàng" });
            }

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
    }
}
