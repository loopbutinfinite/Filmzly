using System.ComponentModel.DataAnnotations;

namespace filmzly_API.Models;

public enum WatchStatus
{
    PlanToWatch = 0,
    Watching = 1,
    Completed = 2,
    Dropped = 3
}

public class MovieEntry
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public User? User { get; set; }

    public int MovieId { get; set; }
    public Movie? Movie { get; set; }

    public WatchStatus Status { get; set; } = WatchStatus.PlanToWatch;

    [Range(1, 10)]
    public int? Rating { get; set; }

    [MaxLength(4000)]
    public string? Review { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
