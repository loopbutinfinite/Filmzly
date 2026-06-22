using System.Linq.Expressions;
using filmzly_API.Data;
using filmzly_API.Dtos;
using filmzly_API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace filmzly_API.Controllers;

[ApiController]
[Route("api/movies")]
public class MoviesController : ControllerBase
{
    private readonly AppDbContext _db;

    public MoviesController(AppDbContext db)
    {
        _db = db;
    }

    private static readonly Expression<Func<Movie, MovieDto>> ToDto = m => new MovieDto
    {
        Id = m.Id,
        Title = m.Title,
        Year = m.Year,
        Director = m.Director,
        Genre = m.Genre,
        RuntimeMinutes = m.RuntimeMinutes,
        PosterUrl = m.PosterUrl,
        Overview = m.Overview,
        AverageRating = m.Entries
            .Where(e => e.Rating != null)
            .Average(e => (double?)e.Rating),
        RatingCount = m.Entries.Count(e => e.Rating != null),
        MemberCount = m.Entries.Count()
    };

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MovieDto>>> List(
        [FromQuery] string? search,
        [FromQuery] string? sort)
    {
        var query = _db.Movies.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(m =>
                m.Title.ToLower().Contains(term) ||
                (m.Director != null && m.Director.ToLower().Contains(term)) ||
                (m.Genre != null && m.Genre.ToLower().Contains(term)));
        }

        var movies = await query.Select(ToDto).ToListAsync();

        movies = sort switch
        {
            "rating" => movies.OrderByDescending(m => m.AverageRating ?? 0).ThenBy(m => m.Title).ToList(),
            "year" => movies.OrderByDescending(m => m.Year ?? 0).ThenBy(m => m.Title).ToList(),
            "popular" => movies.OrderByDescending(m => m.MemberCount).ThenBy(m => m.Title).ToList(),
            _ => movies.OrderBy(m => m.Title).ToList()
        };

        return Ok(movies);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MovieDto>> Get(int id)
    {
        var movie = await _db.Movies.AsNoTracking()
            .Where(m => m.Id == id)
            .Select(ToDto)
            .FirstOrDefaultAsync();

        if (movie is null) return NotFound();
        return Ok(movie);
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<MovieDto>> Create(CreateMovieRequest req)
    {
        var title = req.Title.Trim();

        var exists = await _db.Movies.AnyAsync(m =>
            m.Title.ToLower() == title.ToLower() && m.Year == req.Year);
        if (exists)
            return Conflict(new { message = "That movie already exists in the catalog." });

        var movie = new Movie
        {
            Title = title,
            Year = req.Year,
            Director = req.Director?.Trim(),
            Genre = req.Genre?.Trim(),
            RuntimeMinutes = req.RuntimeMinutes,
            PosterUrl = req.PosterUrl?.Trim(),
            Overview = req.Overview?.Trim()
        };

        _db.Movies.Add(movie);
        await _db.SaveChangesAsync();

        var dto = await _db.Movies.AsNoTracking()
            .Where(m => m.Id == movie.Id)
            .Select(ToDto)
            .FirstAsync();

        return CreatedAtAction(nameof(Get), new { id = movie.Id }, dto);
    }
}
