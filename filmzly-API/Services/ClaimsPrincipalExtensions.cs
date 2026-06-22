using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace filmzly_API.Services;

public static class ClaimsPrincipalExtensions
{
    public static int? GetUserId(this ClaimsPrincipal principal)
    {
        var raw = principal.FindFirstValue(JwtRegisteredClaimNames.Sub)
                  ?? principal.FindFirstValue(ClaimTypes.NameIdentifier);

        return int.TryParse(raw, out var id) ? id : null;
    }
}
