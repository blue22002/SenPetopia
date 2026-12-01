using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("thanh_toan")]
    public class ThanhToan
    {
        [Key]
        [Column("ma_tt")]
        public string MaTt { get; set; } = string.Empty;

        [Column("ma_dh")]
        public string MaDh { get; set; } = string.Empty;

        [Column("phuong_thuc")]
        public string PhuongThuc { get; set; } = string.Empty;

        [Column("so_tien")]
        public decimal SoTien { get; set; }

        [Column("trang_thai")]
        public string TrangThai { get; set; } = string.Empty;

        [Column("ma_gd")]
        public string? MaGiaoDich { get; set; }

        [Column("ngay_tt")]
        public DateTime? NgayThanhToan { get; set; }
    }
}