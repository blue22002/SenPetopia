
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("san_pham")]
    public class SanPham
    {
        [Key]
        [Column("ma_sp")]
        public string MaSp { get; set; } = string.Empty;

        [Column("ma_dm")]
        public string MaDm { get; set; } = string.Empty;

        [Column("ten_sp")]
        public string TenSp { get; set; } = string.Empty;

        [Column("mo_ta")]
        public string? MoTa { get; set; }

        [Column("gia")]
        public decimal GiaBan { get; set; }

        [Column("so_luong_ton")]
        public int SoLuongTon { get; set; }
        [Column("so_luong_ban")]
        public int SoLuongBan { get; set; } = 0;

        [Column("hinh_anh")]
        public string? HinhAnh { get; set; }

        [Column("trang_thai")]
        public bool TrangThai { get; set; }

        [Column("ngay_tao")]
        public DateTime NgayTao { get; set; }
    }
}
