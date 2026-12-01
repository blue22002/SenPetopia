using Microsoft.EntityFrameworkCore;
using SenPetopia.API.Models;

namespace SenPetopia.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<TaiKhoan> TaiKhoans { get; set; }
        public DbSet<NhanVien> NhanViens { get; set; }
        public DbSet<KhachHang> KhachHangs { get; set; }
        public DbSet<DanhMuc> DanhMucs { get; set; }
        public DbSet<SanPham> SanPhams { get; set; }
        public DbSet<GioHang> GioHangs { get; set; }
        public DbSet<ChiTietGioHang> ChiTietGioHangs { get; set; }
        public DbSet<DonHang> DonHangs { get; set; }
        public DbSet<ChiTietDonHang> ChiTietDonHangs { get; set; }
        public DbSet<ThanhToan> ThanhToans { get; set; }
        public DbSet<DiaChiGiaoHang> DiaChiGiaoHang { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Khóa chính kép chi tiết giỏ hàng
            modelBuilder.Entity<ChiTietGioHang>()
                .HasKey(x => new { x.MaGh, x.MaSp });

            // Khóa chính kép chi tiết đơn hàng
            modelBuilder.Entity<ChiTietDonHang>()
                .HasKey(x => new { x.MaDh, x.MaSp });

            // Mỗi tài khoản chỉ liên kết một nhân viên
            modelBuilder.Entity<NhanVien>()
                .HasIndex(x => x.MaTk)
                .IsUnique();

            // Mỗi tài khoản chỉ liên kết một khách hàng
            modelBuilder.Entity<KhachHang>()
                .HasIndex(x => x.MaTk)
                .IsUnique();

            // Mỗi khách hàng chỉ có một giỏ hàng
            modelBuilder.Entity<GioHang>()
                .HasIndex(x => x.MaKh)
                .IsUnique();

            // Mỗi đơn hàng chỉ có một thanh toán
            modelBuilder.Entity<ThanhToan>()
                .HasIndex(x => x.MaDh)
                .IsUnique();
            // Khóa chính địa chỉ giao hàng
            modelBuilder.Entity<DiaChiGiaoHang>()
                .HasKey(x => x.MaDiaChi);

            // Một khách hàng có nhiều địa chỉ giao hàng
            modelBuilder.Entity<DiaChiGiaoHang>()
                .HasOne<KhachHang>()
                .WithMany()
                .HasForeignKey(x => x.MaKh);
        }
    }
}