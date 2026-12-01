
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("tai_khoan")]
    public class TaiKhoan
    {
        [Key]
        [Column("ma_tk")]
        public int MaTk { get; set; }

        [Column("ten_dn")]
        public string TenDangNhap { get; set; } = string.Empty;

        [Column("mat_khau_hash")]
        public string MatKhauMaHoa { get; set; } = string.Empty;

        [Column("vai_tro")]
        public string VaiTro { get; set; } = string.Empty;

        [Column("email")]
        public string Email { get; set; } = string.Empty;

        [Column("trang_thai")]
        public bool TrangThai { get; set; }

        [Column("ngay_tao")]
        public DateTime NgayTao { get; set; }
    }
}
