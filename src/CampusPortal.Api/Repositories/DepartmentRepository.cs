using CampusPortal.Api.Data;
using CampusPortal.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CampusPortal.Api.Repositories;

public class DepartmentRepository : IDepartmentRepository
{
    private readonly CampusPortalDbContext _db;
    public DepartmentRepository(CampusPortalDbContext db) => _db = db;

    public async Task<IReadOnlyList<Department>> GetAllWithCoursesAsync() =>
        await _db.Departments.AsNoTracking().Include(d => d.Courses).OrderBy(d => d.Name).ToListAsync();

    public Task<Department?> GetByIdAsync(int id) => _db.Departments.FirstOrDefaultAsync(d => d.DepartmentId == id);

    public Task<bool> ExistsAsync(int id) => _db.Departments.AnyAsync(d => d.DepartmentId == id);
}
