namespace SenPetopia.API.Models
{
    public class DiaChiGiaoHang
    {
        public string MaDiaChi { get; set; } = string.Empty;

        public string MaKh { get; set; } = string.Empty;

        public string HoTenNguoiNhan { get; set; } = string.Empty;

        public string SdtNguoiNhan { get; set; } = string.Empty;

        public string DiaChiChiTiet { get; set; } = string.Empty;

        public bool LaMacDinh { get; set; } = false;
    }
}