using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SenPetopia.API.Data;
using SenPetopia.API.Models;

namespace SenPetopia.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DiaChiGiaoHangController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DiaChiGiaoHangController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Lấy danh sách địa chỉ của khách hàng
        [HttpGet("khach-hang/{maKh}")]
        public async Task<IActionResult> GetByKhachHang(string maKh)
        {
            var danhSach = await _context.DiaChiGiaoHang
                .Where(x => x.MaKh == maKh)
                .OrderByDescending(x => x.LaMacDinh)
                .ToListAsync();

            return Ok(danhSach);
        }
        // Thêm địa chỉ giao hàng
        [HttpPost]
        public async Task<IActionResult> ThemDiaChi(DiaChiGiaoHang diaChi)
        {
            if (string.IsNullOrWhiteSpace(diaChi.MaKh))
                return BadRequest("Mã khách hàng không hợp lệ");

            diaChi.MaDiaChi = "DC" + Guid.NewGuid().ToString("N")[..10];

            _context.DiaChiGiaoHang.Add(diaChi);
            await _context.SaveChangesAsync();

            return Ok(diaChi);
        }
        // Xóa địa chỉ giao hàng
        [HttpDelete("{maDiaChi}")]
        public async Task<IActionResult> XoaDiaChi(string maDiaChi)
        {
            var diaChi = await _context.DiaChiGiaoHang
                .FirstOrDefaultAsync(x => x.MaDiaChi == maDiaChi);

            if (diaChi == null)
                return NotFound("Không tìm thấy địa chỉ");

            _context.DiaChiGiaoHang.Remove(diaChi);
            await _context.SaveChangesAsync();

            return Ok("Xóa địa chỉ thành công");
        }
        // Cập nhật địa chỉ giao hàng
        [HttpPut("{maDiaChi}")]
        public async Task<IActionResult> CapNhatDiaChi(
            string maDiaChi,
            DiaChiGiaoHang diaChiMoi)
        {
            var diaChi = await _context.DiaChiGiaoHang
                .FirstOrDefaultAsync(x => x.MaDiaChi == maDiaChi);

            if (diaChi == null)
                return NotFound("Không tìm thấy địa chỉ");

            diaChi.HoTenNguoiNhan = diaChiMoi.HoTenNguoiNhan;
            diaChi.SdtNguoiNhan = diaChiMoi.SdtNguoiNhan;
            diaChi.DiaChiChiTiet = diaChiMoi.DiaChiChiTiet;

            await _context.SaveChangesAsync();

            return Ok(diaChi);
        }
        // Đặt địa chỉ mặc định
        [HttpPut("mac-dinh/{maDiaChi}")]
        public async Task<IActionResult> DatMacDinh(string maDiaChi)
        {
            var diaChi = await _context.DiaChiGiaoHang
                .FirstOrDefaultAsync(x => x.MaDiaChi == maDiaChi);

            if (diaChi == null)
                return NotFound("Không tìm thấy địa chỉ");

            var danhSach = await _context.DiaChiGiaoHang
                .Where(x => x.MaKh == diaChi.MaKh)
                .ToListAsync();

            foreach (var item in danhSach)
            {
                item.LaMacDinh = item.MaDiaChi == maDiaChi;
            }

            await _context.SaveChangesAsync();

            return Ok("Đã đặt địa chỉ mặc định");
        }
    }
}