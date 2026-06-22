using filmzly_API.Models;
using Microsoft.EntityFrameworkCore;

namespace filmzly_API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Movie> Movies => Set<Movie>();
    public DbSet<MovieEntry> Entries => Set<MovieEntry>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);

        b.Entity<User>(e =>
        {
            e.HasIndex(u => u.Username).IsUnique();
            e.HasIndex(u => u.Email).IsUnique();
        });

        b.Entity<MovieEntry>(e =>
        {
            e.HasIndex(x => new { x.UserId, x.MovieId }).IsUnique();

            e.HasOne(x => x.User)
                .WithMany(u => u.Entries)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(x => x.Movie)
                .WithMany(m => m.Entries)
                .HasForeignKey(x => x.MovieId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        SeedMovies(b);
    }

    //Placeholder data until a database is setup.
    private static void SeedMovies(ModelBuilder b)
    {
        var seedDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);
        b.Entity<Movie>().HasData(
            new Movie { Id = 1, Title = "The Shawshank Redemption", Year = 1994, Director = "Frank Darabont", Genre = "Drama", RuntimeMinutes = 142, Overview = "Two imprisoned men bond over years, finding solace and eventual redemption through acts of common decency.", CreatedAt = seedDate },
            new Movie { Id = 2, Title = "The Godfather", Year = 1972, Director = "Francis Ford Coppola", Genre = "Crime", RuntimeMinutes = 175, Overview = "The aging patriarch of an organized crime dynasty transfers control of his empire to his reluctant son.", CreatedAt = seedDate },
            new Movie { Id = 3, Title = "Pulp Fiction", Year = 1994, Director = "Quentin Tarantino", Genre = "Crime", RuntimeMinutes = 154, Overview = "The lives of two mob hitmen, a boxer, and others intertwine in four tales of violence and redemption.", CreatedAt = seedDate },
            new Movie { Id = 4, Title = "The Dark Knight", Year = 2008, Director = "Christopher Nolan", Genre = "Action", RuntimeMinutes = 152, Overview = "Batman faces the Joker, a criminal mastermind who plunges Gotham into anarchy.", CreatedAt = seedDate },
            new Movie { Id = 5, Title = "Spirited Away", Year = 2001, Director = "Hayao Miyazaki", Genre = "Animation", RuntimeMinutes = 125, Overview = "A young girl wanders into a world of spirits and must work to free herself and her parents.", CreatedAt = seedDate },
            new Movie { Id = 6, Title = "Parasite", Year = 2019, Director = "Bong Joon-ho", Genre = "Thriller", RuntimeMinutes = 132, Overview = "A poor family schemes to become employed by a wealthy household, with unexpected consequences.", CreatedAt = seedDate },
            new Movie { Id = 7, Title = "Inception", Year = 2010, Director = "Christopher Nolan", Genre = "Sci-Fi", RuntimeMinutes = 148, Overview = "A thief who steals corporate secrets through dream-sharing is given the inverse task of planting an idea.", CreatedAt = seedDate },
            new Movie { Id = 8, Title = "Forrest Gump", Year = 1994, Director = "Robert Zemeckis", Genre = "Drama", RuntimeMinutes = 142, Overview = "The decades of an American man's life unfold as he stumbles through history with simple kindness.", CreatedAt = seedDate },
            new Movie { Id = 9, Title = "The Matrix", Year = 1999, Director = "The Wachowskis", Genre = "Sci-Fi", RuntimeMinutes = 136, Overview = "A hacker learns that reality is a simulation and joins a rebellion against its machine controllers.", CreatedAt = seedDate },
            new Movie { Id = 10, Title = "Whiplash", Year = 2014, Director = "Damien Chazelle", Genre = "Drama", RuntimeMinutes = 106, Overview = "A young drummer enrolls at a cut-throat conservatory under a ruthless, abusive instructor.", CreatedAt = seedDate },
            new Movie { Id = 11, Title = "Your Name", Year = 2016, Director = "Makoto Shinkai", Genre = "Animation", RuntimeMinutes = 106, Overview = "Two teenagers who have never met find themselves mysteriously swapping bodies across time.", CreatedAt = seedDate },
            new Movie { Id = 12, Title = "Interstellar", Year = 2014, Director = "Christopher Nolan", Genre = "Sci-Fi", RuntimeMinutes = 169, Overview = "Explorers travel through a wormhole in search of a new home for a dying humanity.", CreatedAt = seedDate },
            new Movie { Id = 13, Title = "Goodfellas", Year = 1990, Director = "Martin Scorsese", Genre = "Crime", RuntimeMinutes = 145, Overview = "The rise and fall of a mob associate across three decades of organized crime.", CreatedAt = seedDate },
            new Movie { Id = 14, Title = "La La Land", Year = 2016, Director = "Damien Chazelle", Genre = "Musical", RuntimeMinutes = 128, Overview = "A jazz musician and an aspiring actress fall in love while chasing their dreams in Los Angeles.", CreatedAt = seedDate },
            new Movie { Id = 15, Title = "Everything Everywhere All at Once", Year = 2022, Director = "Daniels", Genre = "Sci-Fi", RuntimeMinutes = 139, Overview = "An exhausted laundromat owner is swept into a multiverse adventure to save existence.", CreatedAt = seedDate }
        );
    }
}
