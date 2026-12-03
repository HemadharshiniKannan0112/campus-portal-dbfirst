using CampusPortal.Api.Models;

namespace CampusPortal.Api.Repositories;

/// <summary>Data access for courses. Services depend on this interface so it can be mocked with Moq.</summary>
public interface ICourseRepository
{
    Task<IReadOnlyList<Course>> GetAllAsync(string? search = null, int? departmentId = null);
    Task<Course?> GetByIdAsync(int id);
    Task<bool> CodeExistsAsync(string courseCode, int? excludeCourseId = null);
    Task<Course> AddAsync(Course course);
    Task UpdateAsync(Course course);
    Task DeleteAsync(Course course);
}

public interface IDepartmentRepository
{
    Task<IReadOnlyList<Department>> GetAllWithCoursesAsync();
    Task<Department?> GetByIdAsync(int id);
    Task<bool> ExistsAsync(int id);
}

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByIdAsync(int id);
    Task<bool> EmailExistsAsync(string email);
    Task<User> AddAsync(User user);
    Task<int> CountByDesignationAsync(string designation);
}
