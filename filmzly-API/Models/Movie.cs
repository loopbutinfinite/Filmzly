using System.ComponentModel.DataAnnotations;

namespace filmzly_API.Models;

public class Movie
{
    public int Id { get; set; }

    [Required]
    [MaxLength(256)]
    public string Title { get; set; } = string.Empty;

    public int? Year { get; set; }

    [MaxLength(128)]
    public string? Director { get; set; }

    [MaxLength(128)]
    public string? Genre { get; set; }

    public int? RuntimeMinutes { get; set; }

    [MaxLength(2048)]
    public string? PosterUrl { get; set; }

    [MaxLength(4000)]
    public string? Overview { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<MovieEntry> Entries { get; set; } = new();
}
