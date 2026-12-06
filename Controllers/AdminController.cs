using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Recipendium_Reparsed.Data;
using Recipendium_Reparsed.Models;

namespace Recipendium_Reparsed.Controllers;

[Authorize(Roles = "Admin")]
public class AdminController : Controller
{
    private readonly RecipeDbContext _context;

    public AdminController(RecipeDbContext context)
    {
        _context = context;
    }

    public async Task<IActionResult> Index()
    {
        var model = new AdminDashboardViewModel
        {
            Recipes = await _context.Recipes
                .Include(recipe => recipe.Category)
                .OrderBy(recipe => recipe.Name)
                .ToListAsync(),
            Categories = await _context.Categories
                .Include(category => category.Recipes)
                .OrderBy(category => category.Name)
                .ToListAsync()
        };

        return View(model);
    }
}