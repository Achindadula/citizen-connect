using Microsoft.EntityFrameworkCore;
using MySql.Data.MySqlClient;

namespace IssueReportingAPI.Data
{
    public static class DatabaseInitializer
    {
        public static async Task InitializeAsync(IServiceProvider services, string connectionString)
        {
            await EnsureDatabaseExistsAsync(connectionString);

            using var scope = services.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            await context.Database.EnsureCreatedAsync();
        }

        private static async Task EnsureDatabaseExistsAsync(string connectionString)
        {
            var builder = new MySqlConnectionStringBuilder(connectionString);

            if (string.IsNullOrWhiteSpace(builder.Database))
            {
                throw new InvalidOperationException("The MySQL connection string must include a database name.");
            }

            var databaseName = builder.Database;
            builder.Database = string.Empty;

            await using var connection = new MySqlConnection(builder.ConnectionString);
            await connection.OpenAsync();

            await using var command = connection.CreateCommand();
            command.CommandText =
                $"CREATE DATABASE IF NOT EXISTS `{databaseName.Replace("`", "``")}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;";

            await command.ExecuteNonQueryAsync();
        }
    }
}
