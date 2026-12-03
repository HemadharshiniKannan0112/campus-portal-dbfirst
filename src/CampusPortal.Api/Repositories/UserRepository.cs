using CampusPortal.Api.Data;
using CampusPortal.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CampusPortal.Api.Repositories;

public class UserRepository : IUserRepository
{
    private readonly CampusPortalDbContext _db;
    public UserRepository(CampusPortalDbContext db) => _db = db;

    public Task<User?> GetByEmailAsync(string email) =>
        _db.Users.FirstOrDefaultAsync(u => u.Email == email);

    public Task<User?> GetByIdAsync(int id) => _db.Users.FirstOrDefaultAsync(u => u.UserId == id);

    public Task<bool> EmailExistsAsync(string email) => _db.Users.AnyAsync(u => u.Email == email);

    public async Task<User> AddAsync(User user)
    {
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return user;
    }

    public Task<int> CountByDesignationAsync(string designation) =>
        _db.Users.CountAsync(u => u.Designation == designation);
}
