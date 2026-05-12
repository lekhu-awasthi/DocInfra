using DocInfra.Application.Interfaces;
using DocInfra.Application.Services;
using DocInfra.Infrastructure.Persistence;
using DocInfra.Infrastructure.Storage;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Text;

namespace DocInfra.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection") ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured");
            services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(
                    connectionString,
                    sql => sql.CommandTimeout(60)));

            services.AddScoped<IDocumentStorage, SqlDocumentStorage>();
            services.AddScoped<DocumentService>();
            return services;
        }
    }
}
