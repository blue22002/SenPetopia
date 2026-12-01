
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("gio_hang")]
    public class GioHang
    {
        [Key]
        [Column("ma_gh")]
        public string MaGh { get; set; } = string.Empty;

        [Column("ma_kh")]
        public string MaKh { get; set; } = string.Empty;

        [Column("ngay_tao")]
        public DateTime NgayTao { get; set; }
    }
}
