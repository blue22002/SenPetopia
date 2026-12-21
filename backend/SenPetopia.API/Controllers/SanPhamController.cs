
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SenPetopia.API.Data;
using SenPetopia.API.Models;

namespace SenPetopia.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SanPhamController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SanPhamController(ApplicationDbContext context)
        {
            _context = context;
        }

        public class SanPhamRequest
        {
            public string MaSp { get; set; } = string.Empty;
            public string MaDm { get; set; } = string.Empty;
            public string TenSp { get; set; } = string.Empty;
            public string? MoTa { get; set; }
            public decimal GiaBan { get; set; }
            public int SoLuongTon { get; set; }
            public string? HinhAnh { get; set; }
            public bool TrangThai { get; set; } = true;
            public string? LoaiPhuHop { get; set; }
            public decimal? CanNangPhuHop { get; set; }
            public int? DoTuoiPhuHop { get; set; }
        }

        [HttpPost("upload-anh")]
        public async Task<IActionResult> UploadAnh(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { message = "Vui lòng chọn ảnh" });

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(extension))
                return BadRequest(new { message = "Chỉ chấp nhận ảnh JPG, PNG, WEBP" });

            if (file.Length > 5 * 1024 * 1024)
                return BadRequest(new { message = "Ảnh không được vượt quá 5MB" });

            var folder = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                "images",
                "products"
            );

            if (!Directory.Exists(folder))
                Directory.CreateDirectory(folder);

            var fileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(folder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var imageUrl = $"https://senpetopia-api.onrender.com/images/products/{fileName}";

            return Ok(new
            {
                message = "Tải ảnh thành công",
                hinhAnh = imageUrl
            });
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var products = await (
                from sp in _context.SanPhams
                join dm in _context.DanhMucs
                    on sp.MaDm equals dm.MaDm
                select new
                {
                    maSP = sp.MaSp,
                    maDM = sp.MaDm,
                    tenSP = sp.TenSp,
                    danhMuc = dm.TenDanhMuc,
                    giaBan = sp.GiaBan,
                    soLuongTon = sp.SoLuongTon,
                    soLuongBan = sp.SoLuongBan,
                    hinhAnh = sp.HinhAnh,
                    moTa = sp.MoTa,
                    trangThai = sp.TrangThai
                }
            ).ToListAsync();

            return Ok(products);
        }

        [HttpGet("{maSp}")]
        public async Task<IActionResult> GetById(string maSp)
        {
            var sanPham = await _context.SanPhams
                .FirstOrDefaultAsync(x => x.MaSp == maSp);

            if (sanPham == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm" });

            return Ok(sanPham);
        }

        [HttpPost]
        public async Task<IActionResult> Them([FromBody] SanPhamRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.MaSp) ||
                string.IsNullOrWhiteSpace(request.MaDm) ||
                string.IsNullOrWhiteSpace(request.TenSp))
                return BadRequest(new { message = "Vui lòng nhập mã sản phẩm, danh mục và tên sản phẩm" });

            if (request.GiaBan < 0 || request.SoLuongTon < 0)
                return BadRequest(new { message = "Giá bán và số lượng tồn không được âm" });

            if (await _context.SanPhams.AnyAsync(x => x.MaSp == request.MaSp))
                return BadRequest(new { message = "Mã sản phẩm đã tồn tại" });

            if (!await _context.DanhMucs.AnyAsync(x => x.MaDm == request.MaDm))
                return BadRequest(new { message = "Danh mục không tồn tại" });

            var sanPham = new SanPham
            {
                MaSp = request.MaSp,
                MaDm = request.MaDm,
                TenSp = request.TenSp,
                MoTa = request.MoTa,
                GiaBan = request.GiaBan,
                SoLuongTon = request.SoLuongTon,
                HinhAnh = request.HinhAnh,
                TrangThai = request.TrangThai,
                NgayTao = DateTime.UtcNow
            };

            _context.SanPhams.Add(sanPham);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Thêm sản phẩm thành công", maSp = sanPham.MaSp });
        }

        [HttpPut("{maSp}")]
        public async Task<IActionResult> Sua(string maSp, [FromBody] SanPhamRequest request)
        {
            var sanPham = await _context.SanPhams
                .FirstOrDefaultAsync(x => x.MaSp == maSp);

            if (sanPham == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm" });

            if (string.IsNullOrWhiteSpace(request.MaDm) ||
                string.IsNullOrWhiteSpace(request.TenSp))
                return BadRequest(new { message = "Vui lòng nhập danh mục và tên sản phẩm" });

            if (request.GiaBan < 0 || request.SoLuongTon < 0)
                return BadRequest(new { message = "Giá bán và số lượng tồn không được âm" });

            if (!await _context.DanhMucs.AnyAsync(x => x.MaDm == request.MaDm))
                return BadRequest(new { message = "Danh mục không tồn tại" });

            sanPham.MaDm = request.MaDm;
            sanPham.TenSp = request.TenSp;
            sanPham.MoTa = request.MoTa;
            sanPham.GiaBan = request.GiaBan;
            sanPham.SoLuongTon = request.SoLuongTon;
            sanPham.HinhAnh = request.HinhAnh;
            sanPham.TrangThai = request.TrangThai;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật sản phẩm thành công" });
        }

        [HttpDelete("{maSp}")]
        public async Task<IActionResult> Xoa(string maSp)
        {
            var sanPham = await _context.SanPhams
                .FirstOrDefaultAsync(x => x.MaSp == maSp);

            if (sanPham == null)
                return NotFound(new { message = "Không tìm thấy sản phẩm" });

            // Ngừng kinh doanh thay vì xóa thật
            sanPham.TrangThai = false;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Ngừng kinh doanh sản phẩm thành công" });
        }
    }
}
