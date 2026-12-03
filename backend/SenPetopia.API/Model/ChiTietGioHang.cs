using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("chi_tiet_gio_hang")]
    public class ChiTietGioHang
    {
        [Column("ma_gh")]
        public string MaGh { get; set; } = string.Empty;

        [Column("ma_sp")]
        public string MaSp { get; set; } = string.Empty;

        [Column("so_luong")]
        public int SoLuong { get; set; }
    }
}