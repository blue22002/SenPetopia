
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("danh_muc")]
    public class DanhMuc
    {
        [Key]
        [Column("ma_dm")]
        public string MaDm { get; set; } = string.Empty;

        [Column("ten_dm")]
        public string TenDanhMuc { get; set; } = string.Empty;

        [Column("mo_ta")]
        public string? MoTa { get; set; }

        [Column("trang_thai")]
        public bool TrangThai { get; set; }
    }
}
