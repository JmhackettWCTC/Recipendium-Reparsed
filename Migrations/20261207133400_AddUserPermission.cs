using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Recipendium_Reparsed.Data;

#nullable disable

namespace Recipendium_Reparsed.Migrations;

[DbContext(typeof(RecipeDbContext))]
[Migration("20261207133400_AddUserPermission")]
public sealed class AddUserPermission : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Permission",
            table: "AspNetUsers",
            type: "nvarchar(max)",
            nullable: false,
            defaultValue: "member");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "Permission",
            table: "AspNetUsers");
    }
}