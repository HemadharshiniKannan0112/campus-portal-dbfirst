using CampusPortal.Api.Data;
using CampusPortal.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CampusPortal.Api.Repositories;

public class CourseRepository : ICourseRepository
{
    private readonly CampusPortalDbContext _db;
    public CourseRepository(CampusPortalDbContext db) => _db = db;

    public async Task<IReadOnlyList<Course>> GetAllAsync(string? search = null, int? departmentId = null)
    {
        // Include() makes EF generate a JOIN with Departments and Users (scaffolded navigation properties).
        IQueryable<Course> query = _db.Courses
            .AsNoTracking()
            .Include(c => c.Department)
            .Include(c => c.CreatedByUser);

        if (departmentId.HasValue)
            query = query.Where(c => c.DepartmentId == departmentId.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(c => c.Title.Contains(term)
                                  || c.CourseCode.Contains(term)
                                  || c.InstructorName.Contains(term));
        }

        return await query.OrderBy(c => c.CourseCode).ToListAsync();
    }

    public Task<Course?> GetByIdAsync(int id) =>
        _db.Courses.Include(c => c.Department).Include(c => c.CreatedByUser)
           .FirstOrDefaultAsync(c => c.CourseId == id);

    public Task<bool> CodeExistsAsync(string courseCode, int? excludeCourseId = null) =>
        _db.Courses.AnyAsync(c => c.CourseCode == courseCode
                               && (!excludeCourseId.HasValue || c.CourseId != excludeCourseId.Value));

    public async Task<Course> AddAsync(Course course)
    {
        _db.Courses.Add(course);
        await _db.SaveChangesAsync();
        await _db.Entry(course).Reference(c => c.Department).LoadAsync();
        await _db.Entry(course).Reference(c => c.CreatedByUser).LoadAsync();
        return course;
    }

    public async Task UpdateAsync(Course course)
    {
        _db.Courses.Update(course);
        await _db.SaveChangesAsync();
        await _db.Entry(course).Reference(c => c.Department).LoadAsync();
    }

    public async Task DeleteAsync(Course course)
    {
        _db.Courses.Remove(course);
        await _db.SaveChangesAsync();
    }
}
