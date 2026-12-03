using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("nhan_vien")]
    public class NhanVien
    {
        [Key]
        [Column("ma_nv")]
        public string MaNv { get; set; } = string.Empty;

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