using filmzly_API.Data;
using filmzly_API.Dtos;
using filmzly_API.Models;
using filmzly_API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace filmzly_API.Controllers;

[Authorize]
[ApiController]
[Route("api/entries")]
public class EntriesController : ControllerBase
{
    private readonly AppDbContext _db;

    public EntriesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<EntryDto>>> List([FromQuery] WatchStatus? status)
    {
        var userId = User.GetUserId();
        if (userId is null) return Unauthorized();

        var query = _db.Entries.AsNoTracking()
            .Where(e => e.UserId == userId.Value);

        if (status is not null)
            query = query.Where(e => e.Status == status.Value);

        var entries = await query
            .Include(e => e.Movie)
            .OrderByDescending(e => e.UpdatedAt)
            .ToListAsync();

        return Ok(entries.Select(ToDto));
    }

    [HttpGet("by-movie/{movieId:int}")]
    public async Task<ActionResult<EntryDto>> GetByMovie(int movieId)
    {
        var userId = User.GetUserId();
        if (userId is null) return Unauthorized();

        var entry = await _db.Entries.AsNoTracking()
            .Include(e => e.Movie)
            .FirstOrDefaultAsync(e => e.UserId == userId.Value && e.MovieId == movieId);

        if (entry is null) return NotFound();
        return Ok(ToDto(entry));
    }

    [HttpPost]
    public async Task<ActionResult<EntryDto>> Create(CreateEntryRequest req)
    {
        var userId = User.GetUserId();
        if (userId is null) return Unauthorized();

        var movieExists = await _db.Movies.AnyAsync(m => m.Id == req.MovieId);
        if (!movieExists)
            return NotFound(new { message = "Movie not found." });

        var already = await _db.Entries
            .AnyAsync(e => e.UserId == userId.Value && e.MovieId == req.MovieId);
        if (already)
            return Conflict(new { message = "This movie is already on your list." });

        var entry = new MovieEntry
        {
            UserId = userId.Value,
            MovieId = req.MovieId,
            Status = req.Status,
            Rating = req.Rating,
            Review = req.Review?.Trim()
        };

        _db.Entries.Add(entry);
        await _db.SaveChangesAsync();

        await _db.Entry(entry).Reference(e => e.Movie).LoadAsync();
        return CreatedAtAction(nameof(GetByMovie), new { movieId = entry.MovieId }, ToDto(entry));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<EntryDto>> Update(int id, UpdateEntryRequest req)
    {
        var userId = User.GetUserId();
        if (userId is null) return Unauthorized();

        var entry = await _db.Entries
            .Include(e => e.Movie)
            .FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId.Value);

        if (entry is null) return NotFound();

        entry.Status = req.Status;
        entry.Rating = req.Rating;
        entry.Review = req.Review?.Trim();
        entry.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(ToDto(entry));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = User.GetUserId();
        if (userId is null) return Unauthorized();

        var entry = await _db.Entries
            .FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId.Value);

        if (entry is null) return NotFound();

        _db.Entries.Remove(entry);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("stats")]
    public async Task<ActionResult<StatsDto>> Stats()
    {
        var userId = User.GetUserId();
        if (userId is null) return Unauthorized();

        var entries = await _db.Entries.AsNoTracking()
            .Where(e => e.UserId == userId.Value)
            .Select(e => new { e.Status, e.Rating })
            .ToListAsync();

        var rated = entries.Where(e => e.Rating != null).Select(e => e.Rating!.Value).ToList();

        return Ok(new StatsDto
        {
            Total = entries.Count,
            PlanToWatch = entries.Count(e => e.Status == WatchStatus.PlanToWatch),
            Watching = entries.Count(e => e.Status == WatchStatus.Watching),
            Completed = entries.Count(e => e.Status == WatchStatus.Completed),
            Dropped = entries.Count(e => e.Status == WatchStatus.Dropped),
            MeanRating = rated.Count > 0 ? Math.Round(rated.Average(), 2) : null,
            RatedCount = rated.Count
        });
    }

    private static EntryDto ToDto(MovieEntry e) => new()
    {
        Id = e.Id,
        Status = e.Status,
        Rating = e.Rating,
        Review = e.Review,
        CreatedAt = e.CreatedAt,
        UpdatedAt = e.UpdatedAt,
        Movie = new MovieDto
        {
            Id = e.Movie!.Id,
            Title = e.Movie.Title,
            Year = e.Movie.Year,
            Director = e.Movie.Director,
            Genre = e.Movie.Genre,
            RuntimeMinutes = e.Movie.RuntimeMinutes,
            PosterUrl = e.Movie.PosterUrl,
            Overview = e.Movie.Overview
        }
    };
}
