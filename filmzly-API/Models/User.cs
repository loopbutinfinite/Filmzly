using System.ComponentModel.DataAnnotations;

namespace filmzly_API.Models;

public class User
{
    public int Id { get; set; }

    [Required]
    [MaxLength(32)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<MovieEntry> Entries { get; set; } = new();
}
