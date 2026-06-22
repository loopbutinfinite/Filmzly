namespace filmzly_API.Services;

public class JwtSettings
{
    public const string SectionName = "Jwt";

    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = "filmzly";
    public string Audience { get; set; } = "filmzly-client";
    public int ExpiresMinutes { get; set; } = 60 * 24 * 7;
}
