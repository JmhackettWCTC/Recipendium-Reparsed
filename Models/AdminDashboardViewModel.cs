namespace Recipendium_Reparsed.Models;

public class AdminDashboardViewModel
{
    public List<Recipe> Recipes { get; set; } = new();
    public List<Category> Categories { get; set; } = new();
}