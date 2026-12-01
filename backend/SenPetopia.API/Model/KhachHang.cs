
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("khach_hang")]
    public class KhachHang
    {
        [Key]
        [Column("ma_kh")]
        public string MaKh { get; set; } = string.Empty;

        [Column("ma_tk")]
        public int MaTk { get; set; }

        [Column("ho_ten")]
        public string HoTen { get; set; } = string.Empty;

        [Column("sdt")]
        public string? Sdt { get; set; }

        [Column("dia_chi")]
        public string? DiaChi { get; set; }
    }
}
