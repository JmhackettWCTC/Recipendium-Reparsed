using System.ComponentModel.DataAnnotations;

namespace Recipendium_Reparsed.Models.Dtos;

public class CreateSubRecipeDto
{
    [Required(ErrorMessage = "Sub-recipe name is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Sub-recipe name must be between 2 and 100 characters.")]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = "Sub-recipe ingredients are required.")]
    public string Ingredients { get; set; } = "";

    [Required(ErrorMessage = "Sub-recipe instructions are required.")]
    public string Instructions { get; set; } = "";

    public int Order { get; set; }
}