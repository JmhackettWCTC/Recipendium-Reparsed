using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Recipendium_Reparsed.Models;

namespace Recipendium_Reparsed.Data;

public sealed class DatabaseRoleClaimsTransformation : IClaimsTransformation
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RecipeDbContext _dbContext;

    public DatabaseRoleClaimsTransformation(UserManager<ApplicationUser> userManager, RecipeDbContext dbContext)
    {
        _userManager = userManager;
        _dbContext = dbContext;
    }

    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.Identity is not ClaimsIdentity identity || !identity.IsAuthenticated)
        {
            return principal;
        }

        foreach (var claim in identity.FindAll(identity.RoleClaimType).ToList())
        {
            identity.RemoveClaim(claim);
        }

        var user = await _userManager.GetUserAsync(principal);
        if (user?.SiteUserId is not long siteUserId)
        {
            return principal;
        }

        var siteUser = await _dbContext.SiteUsers.SingleOrDefaultAsync(item => item.UserId == siteUserId);
        if (string.Equals(siteUser?.Permission, "admin", StringComparison.OrdinalIgnoreCase))
        {
            identity.AddClaim(new Claim(identity.RoleClaimType, "Admin"));
        }

        return principal;
    }
}