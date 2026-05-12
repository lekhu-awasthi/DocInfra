using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace DocInfra.Infrastructure.Persistence
{
    public sealed class AppDbContext: DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
        public DbSet<Document> Documents => Set<Document>();
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Document>(entity =>
            {
                entity.HasKey(d => d.Id);
                entity.Property(d => d.Id)
                        .ValueGeneratedNever();
                entity.Property(d => d.FileName)
                    .IsRequired()
                    .HasMaxLength(512);
                entity.Property(d => d.OriginalFileName)
                    .IsRequired()
                    .HasMaxLength(512);
                entity.Property(d => d.Md5Hash)
                .IsRequired()
                .HasMaxLength(128);

                entity.Property(d => d.Md5Hash)
                .IsRequired()
                .HasMaxLength(32)
                .IsFixedLength();
                entity.Property(d => d.FileSize)
                .IsRequired();
                entity.Property(d => d.BinaryData)
                .IsRequired()
                .HasColumnType("VARBINARY(MAX)");
                entity.Property(d => d.UploadedAt)
                .IsRequired();

                //created index on md5 for faster duplicate detection
                entity.HasIndex(d => d.Md5Hash)
                .HasDatabaseName("IX_Documents_Md5Hash");
                entity.HasIndex(d => d.UploadedAt)
                .HasDatabaseName("IX_Documents_UploadedAt");
            });
        }
    }
}
