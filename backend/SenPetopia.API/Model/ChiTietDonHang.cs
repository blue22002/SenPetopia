using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("chi_tiet_don_hang")]
    public class ChiTietDonHang
    {
        [Column("ma_dh")]
        public string MaDh { get; set; } = string.Empty;

        [Column("ma_sp")]
        public string MaSp { get; set; } = string.Empty;

        [Column("so_luong")]
        public int SoLuong { get; set; }

        [Column("don_gia")]
        public decimal DonGia { get; set; }
    }
}