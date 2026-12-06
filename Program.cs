using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Recipendium_Reparsed.Data;
using Recipendium_Reparsed.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();

builder.Services.AddDbContext<RecipeDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
    .AddEntityFrameworkStores<RecipeDbContext>()
    .AddDefaultTokenProviders();
builder.Services.AddTransient<IClaimsTransformation, DatabaseRoleClaimsTransformation>();


var app = builder.Build();

// Apply database migrations before using Identity or application tables.
var migrationsApplied = false;
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<RecipeDbContext>();
    try
    {
        await db.Database.MigrateAsync();
        migrationsApplied = true;
    }
    catch (SqlException exception) when (exception.Number == 2714)
    {
        app.Logger.LogCritical(exception,
            "Database migrations failed because an object already exists. The database schema and migration history may be out of sync. See the database startup section in README.md before baselining or using a new database.");
    }
    catch (Exception exception)
    {
        app.Logger.LogCritical(exception, "Database migrations failed during application startup.");
    }
}

// Seed Admin role and assign it to the configured email after migrations succeed.
if (migrationsApplied)
{
    using var scope = app.Services.CreateScope();
    try
    {
        await RoleSeeder.SeedAsync(scope.ServiceProvider, builder.Configuration);
    }
    catch (Exception exception)
    {
        app.Logger.LogCritical(exception, "Identity role seeding failed during application startup.");
        throw;
    }
}

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();

    // Catch unhandled exceptions and redirect to the Error page
    app.UseExceptionHandler("/Home/Error");
}
else
{
    // In development, show detailed error pages
    app.UseDeveloperExceptionPage();
}

// Handle status codes like 404 by redirecting to a friendly page (skip API requests so they return proper JSON errors)
app.UseWhen(context => !context.Request.Path.StartsWithSegments("/api"), appBuilder =>
{
    appBuilder.UseStatusCodePagesWithReExecute("/Home/Error", "?statusCode={0}");
});

app.UseWhen(context => context.Request.Path.StartsWithSegments("/api"), apiBuilder =>
{
    apiBuilder.UseStatusCodePages("application/problem+json", "{{\"title\":\"Request failed\",\"status\":{0}}}");
});

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapStaticAssets();

app.MapControllers();

// Minimal API endpoint: returns the total recipe count as JSON
app.MapGet("/api/recipes/count", async (RecipeDbContext db) => await db.Recipes.CountAsync());

app.MapControllerRoute(
        name: "default",
        pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();

public partial class Program { }