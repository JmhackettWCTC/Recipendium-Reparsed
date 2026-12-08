using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Recipendium_Reparsed.Data;

#nullable disable

namespace Recipendium_Reparsed.Migrations;

[DbContext(typeof(RecipeDbContext))]
[Migration("20261207165600_AddIdentitySiteUserMapping")]
public sealed class AddIdentitySiteUserMapping : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<long>(
            name: "SiteUserID",
            table: "AspNetUsers",
            type: "bigint",
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_AspNetUsers_SiteUserID",
            table: "AspNetUsers",
            column: "SiteUserID",
            unique: true,
            filter: "[SiteUserID] IS NOT NULL");

        migrationBuilder.AddForeignKey(
            name: "FK_AspNetUsers_SiteUser_SiteUserID",
            table: "AspNetUsers",
            column: "SiteUserID",
            principalTable: "SiteUser",
            principalColumn: "UserID",
            onDelete: ReferentialAction.Restrict);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_AspNetUsers_SiteUser_SiteUserID",
            table: "AspNetUsers");

        migrationBuilder.DropIndex(
            name: "IX_AspNetUsers_SiteUserID",
            table: "AspNetUsers");

        migrationBuilder.DropColumn(
            name: "SiteUserID",
            table: "AspNetUsers");
    }
}