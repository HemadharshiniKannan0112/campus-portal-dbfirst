using CampusPortal.Api.DTOs;
using CampusPortal.Api.Exceptions;
using CampusPortal.Api.Models;
using CampusPortal.Api.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CampusPortal.Api.Services;

public interface ICourseService
{
    Task<IReadOnlyList<CourseDto>> GetAllAsync(string? search = null, int? departmentId = null);
    Task<CourseDto> GetByIdAsync(int id);
    Task<CourseDto> CreateAsync(CourseRequest request, int? createdByUserId);
    Task<CourseDto> UpdateAsync(int id, CourseRequest request);
    Task DeleteAsync(int id);
}

/// <summary>Business logic for course records (validation, duplicate checks, mapping).</summary>
public class CourseService : ICourseService
{
    private readonly ICourseRepository _courses;
    private readonly IDepartmentRepository _departments;

    public CourseService(ICourseRepository courses, IDepartmentRepository departments)
    {
        _courses = courses;
        _departments = departments;
    }

    public async Task<IReadOnlyList<CourseDto>> GetAllAsync(string? search = null, int? departmentId = null)
    {
        if (departmentId is <= 0)
            throw new BadRequestException("Department id must be a positive number.");

        var list = await _courses.GetAllAsync(search, departmentId);
        return list.Select(c => c.ToDto()).ToList();
    }

    public async Task<CourseDto> GetByIdAsync(int id)
    {
        if (id <= 0) throw new BadRequestException("Course id must be a positive number.");
        var course = await _courses.GetByIdAsync(id) ?? throw new NotFoundException($"Course with id {id} was not found.");
        return course.ToDto();
    }

    public async Task<CourseDto> CreateAsync(CourseRequest request, int? createdByUserId)
    {
        ArgumentNullException.ThrowIfNull(request);
        var code = NormaliseCode(request.CourseCode);
        await ValidateAsync(request, code, excludeId: null);

        var course = new Course
        {
            CourseCode = code,
            Title = request.Title.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            Credits = request.Credits,
            Capacity = request.Capacity,
            InstructorName = request.InstructorName.Trim(),
            StartDate = request.StartDate!.Value,
            DepartmentId = request.DepartmentId,
            CreatedByUserId = createdByUserId,
            CreatedAt = DateTime.UtcNow
        };

        try
        {
            var saved = await _courses.AddAsync(course);
            return saved.ToDto();
        }
        catch (DbUpdateException)
        {
            throw new ConflictException("The course could not be saved because it conflicts with existing data.");
        }
    }

    public async Task<CourseDto> UpdateAsync(int id, CourseRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        if (id <= 0) throw new BadRequestException("Course id must be a positive number.");

        var course = await _courses.GetByIdAsync(id) ?? throw new NotFoundException($"Course with id {id} was not found.");
        var code = NormaliseCode(request.CourseCode);
        await ValidateAsync(request, code, excludeId: id);

        course.CourseCode = code;
        course.Title = request.Title.Trim();
        course.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        course.Credits = request.Credits;
        course.Capacity = request.Capacity;
        course.InstructorName = request.InstructorName.Trim();
        course.StartDate = request.StartDate!.Value;
        course.DepartmentId = request.DepartmentId;
        course.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _courses.UpdateAsync(course);
        }
        catch (DbUpdateException)
        {
            throw new ConflictException("The course could not be updated because it conflicts with existing data.");
        }
        return course.ToDto();
    }

    public async Task DeleteAsync(int id)
    {
        if (id <= 0) throw new BadRequestException("Course id must be a positive number.");
        var course = await _courses.GetByIdAsync(id) ?? throw new NotFoundException($"Course with id {id} was not found.");
        await _courses.DeleteAsync(course);
    }

    private async Task ValidateAsync(CourseRequest request, string code, int? excludeId)
    {
        if (string.IsNullOrWhiteSpace(code)) throw new BadRequestException("Course code is required.");
        if (string.IsNullOrWhiteSpace(request.Title)) throw new BadRequestException("Title is required.");
        if (string.IsNullOrWhiteSpace(request.InstructorName)) throw new BadRequestException("Instructor name is required.");
        if (request.Credits is < 1 or > 10) throw new BadRequestException("Credits must be between 1 and 10.");
        if (request.Capacity is < 1 or > 500) throw new BadRequestException("Capacity must be between 1 and 500.");
        if (request.StartDate is null) throw new BadRequestException("Start date is required.");

        if (!await _departments.ExistsAsync(request.DepartmentId))
            throw new BadRequestException($"Department with id {request.DepartmentId} does not exist.");

        if (await _courses.CodeExistsAsync(code, excludeId))
            throw new ConflictException($"A course with code '{code}' already exists.");
    }

    private static string NormaliseCode(string? code) => (code ?? string.Empty).Trim().ToUpperInvariant();
}
