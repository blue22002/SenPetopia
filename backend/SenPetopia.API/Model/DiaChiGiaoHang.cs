
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SenPetopia.API.Models
{
    [Table("dia_chi_giao_hang")]
    public class DiaChiGiaoHang
    {
        [Key]
        [Column("ma_dia_chi", TypeName = "varchar(20)")]
        public string MaDiaChi { get; set; } = string.Empty;

        [Required]
        [Column("ma_kh", TypeName = "varchar(20)")]
        public string MaKh { get; set; } = string.Empty;

        [Required]
        [Column("ho_ten_nguoi_nhan", TypeName = "varchar(100)")]
        public string HoTenNguoiNhan { get; set; } = string.Empty;

        [Required]
        [Column("sdt_nguoi_nhan", TypeName = "varchar(20)")]
        public string SdtNguoiNhan { get; set; } = string.Empty;

        [Required]
        [Column("tinh_thanh", TypeName = "varchar(100)")]
        public string TinhThanh { get; set; } = string.Empty;

        [Required]
        [Column("phuong_xa", TypeName = "varchar(100)")]
        public string PhuongXa { get; set; } = string.Empty;

        [Required]
        [Column("dia_chi_chi_tiet", TypeName = "text")]
        public string DiaChiChiTiet { get; set; } = string.Empty;

        [Column("la_mac_dinh")]
        public bool LaMacDinh { get; set; } = false;
    }
}
