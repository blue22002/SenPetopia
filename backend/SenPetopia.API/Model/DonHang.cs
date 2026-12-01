using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("don_hang")]
    public class DonHang
    {
        [Key]
        [Column("ma_dh")]
        public string MaDh { get; set; } = string.Empty;

        [Column("ma_kh")]
        public string MaKh { get; set; } = string.Empty;

        [Column("ma_nv")]
        public string? MaNv { get; set; }

        [Column("ngay_dat")]
        public DateTime NgayDat { get; set; }

        [Column("dia_chi_giao")]
        public string DiaChiGiaoHang { get; set; } = string.Empty;

        [Column("tong_tien")]
        public decimal TongTien { get; set; }

        [Column("trang_thai")]
        public string TrangThai { get; set; } = string.Empty;

        [Column("ghi_chu")]
        public string? GhiChu { get; set; }
    }
}