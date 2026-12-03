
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
