using CampusPortal.Api.DTOs;
using CampusPortal.Api.Models;

namespace CampusPortal.Api.Tests;

/// <summary>Shared builders for test data (keeps the Arrange step short and readable).</summary>
internal static class TestData
{
    public static Department Cse => new() { DepartmentId = 1, Code = "CSE", Name = "Computer Science & Engineering" };

    public static Course Course(int id = 1, string code = "CSE101") => new()
    {
        CourseId = id,
        CourseCode = code,
        Title = "Introduction to Programming",
        Credits = 4,
        Capacity = 100,
        InstructorName = "Dr. Meera Raman",
        StartDate = new DateOnly(2027, 1, 11),
        DepartmentId = 1,
        Department = Cse
    };

    public static CourseRequest ValidRequest(string code = "cse330") => new()
    {
        CourseCode = code,
        Title = "Cloud Computing",
        Description = "Azure fundamentals",
        Credits = 3,
        Capacity = 60,
        InstructorName = "Dr. Meera Raman",
        StartDate = new DateOnly(2027, 2, 1),
        DepartmentId = 1
    };
}
