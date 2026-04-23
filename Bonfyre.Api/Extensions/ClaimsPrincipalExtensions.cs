using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Bonfyre.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    /// <summary>
    /// Returns the current authenticated user's ID from the JWT sub claim.
    /// Throws if the user is not authenticated.
    /// </summary>
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var userIdClaim = user.FindFirstValue(JwtRegisteredClaimNames.Sub)
            ?? user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException("User ID claim not found in token");

        return int.Parse(userIdClaim);
    }

    public static string? GetUsername(this ClaimsPrincipal user)
    {
        return user.FindFirstValue(JwtRegisteredClaimNames.UniqueName)
            ?? user.FindFirstValue(ClaimTypes.Name);
    }
}