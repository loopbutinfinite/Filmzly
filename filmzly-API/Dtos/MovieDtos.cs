using System.ComponentModel.DataAnnotations;
using filmzly_API.Models;

namespace filmzly_API.Dtos;

public record MovieDto
{
    public int Id { get; init; }
    public string Title { get; init; } = string.Empty;
    public int? Year { get; init; }
    public string? Director { get; init; }
    public string? Genre { get; init; }
    public int? RuntimeMinutes { get; init; }
    public string? PosterUrl { get; init; }
    public string? Overview { get; init; }
    public double? AverageRating { get; init; }
    public int RatingCount { get; init; }
    public int MemberCount { get; init; }
}

public record CreateMovieRequest
{
    [Required]
    [MaxLength(256)]
    public string Title { get; init; } = string.Empty;

    [Range(1888, 2100)]
    public int? Year { get; init; }

    [MaxLength(128)]
    public string? Director { get; init; }

    [MaxLength(128)]
    public string? Genre { get; init; }

    [Range(1, 1000)]
    public int? RuntimeMinutes { get; init; }

    [MaxLength(2048)]
    public string? PosterUrl { get; init; }

    [MaxLength(4000)]
    public string? Overview { get; init; }
}

public record EntryDto
{
    public int Id { get; init; }
    public WatchStatus Status { get; init; }
    public int? Rating { get; init; }
    public string? Review { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
    public MovieDto Movie { get; init; } = null!;
}

public record CreateEntryRequest
{
    [Required]
    public int MovieId { get; init; }

    [Required]
    public WatchStatus Status { get; init; }

    [Range(1, 10)]
    public int? Rating { get; init; }

    [MaxLength(4000)]
    public string? Review { get; init; }
}

public record UpdateEntryRequest
{
    [Required]
    public WatchStatus Status { get; init; }

    [Range(1, 10)]
    public int? Rating { get; init; }

    [MaxLength(4000)]
    public string? Review { get; init; }
}

public record StatsDto
{
    public int Total { get; init; }
    public int PlanToWatch { get; init; }
    public int Watching { get; init; }
    public int Completed { get; init; }
    public int Dropped { get; init; }
    public double? MeanRating { get; init; }
    public int RatedCount { get; init; }
}
