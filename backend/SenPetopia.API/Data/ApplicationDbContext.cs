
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

            modelBuilder.Entity<ChiTietGioHang>()
                .HasKey(x => new { x.MaGh, x.MaSp });

            modelBuilder.Entity<ChiTietDonHang>()
                .HasKey(x => new { x.MaDh, x.MaSp });

            modelBuilder.Entity<ChiTietDonHang>()
                .HasOne<DonHang>()
                .WithMany()
                .HasForeignKey(x => x.MaDh);

            modelBuilder.Entity<NhanVien>()
                .HasIndex(x => x.MaTk)
                .IsUnique();

            modelBuilder.Entity<KhachHang>()
                .HasIndex(x => x.MaTk)
                .IsUnique();

            modelBuilder.Entity<GioHang>()
                .HasIndex(x => x.MaKh)
                .IsUnique();

            modelBuilder.Entity<ThanhToan>()
                .HasIndex(x => x.MaDh)
                .IsUnique();

            modelBuilder.Entity<DiaChiGiaoHang>()
                .HasKey(x => x.MaDiaChi);

            modelBuilder.Entity<DiaChiGiaoHang>()
                .HasOne<KhachHang>()
                .WithMany()
                .HasForeignKey(x => x.MaKh);
        }
    }
}
