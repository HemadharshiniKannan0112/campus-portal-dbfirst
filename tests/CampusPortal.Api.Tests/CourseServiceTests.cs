using CampusPortal.Api.DTOs;
using CampusPortal.Api.Exceptions;
using CampusPortal.Api.Models;
using CampusPortal.Api.Repositories;
using CampusPortal.Api.Services;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace CampusPortal.Api.Tests;

/// <summary>
/// Unit tests for CourseService. The repository layer is mocked with Moq, so no database is touched.
/// Every test follows Arrange-Act-Assert.
/// </summary>
public class CourseServiceTests
{
    private readonly Mock<ICourseRepository> _courseRepo = new();
    private readonly Mock<IDepartmentRepository> _deptRepo = new();
    private readonly CourseService _sut;

    public CourseServiceTests()
    {
        _deptRepo.Setup(r => r.ExistsAsync(1)).ReturnsAsync(true);
        _sut = new CourseService(_courseRepo.Object, _deptRepo.Object);
    }

    // ---------- Read ----------

    [Fact]
    public async Task GetAllAsync_ReturnsMappedCourses_WithDepartmentName()
    {
        // Arrange
        _courseRepo.Setup(r => r.GetAllAsync(null, null))
                   .ReturnsAsync(new List<Course> { TestData.Course(1, "CSE101"), TestData.Course(2, "CSE210") });

        // Act
        var result = await _sut.GetAllAsync();

        // Assert
        Assert.Equal(2, result.Count);
        Assert.Equal("CSE101", result[0].CourseCode);
        Assert.Equal("Computer Science & Engineering", result[0].DepartmentName);
    }

    [Fact]
    public async Task GetAllAsync_WhenNoCourses_ReturnsEmptyList()
    {
        _courseRepo.Setup(r => r.GetAllAsync(It.IsAny<string?>(), It.IsAny<int?>())).ReturnsAsync(new List<Course>());

        var result = await _sut.GetAllAsync("nothing-matches");

        Assert.Empty(result);
    }

    [Fact]
    public async Task GetByIdAsync_ExistingId_ReturnsCourse()
    {
        _courseRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(TestData.Course());

        var result = await _sut.GetByIdAsync(1);

        Assert.Equal(1, result.CourseId);
        Assert.Equal("Introduction to Programming", result.Title);
    }

    [Fact]
    public async Task GetByIdAsync_UnknownId_ThrowsNotFound()
    {
        _courseRepo.Setup(r => r.GetByIdAsync(99)).ReturnsAsync((Course?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.GetByIdAsync(99));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-5)]
    public async Task GetByIdAsync_InvalidId_ThrowsBadRequest_AndNeverHitsRepository(int id)
    {
        await Assert.ThrowsAsync<BadRequestException>(() => _sut.GetByIdAsync(id));
        _courseRepo.Verify(r => r.GetByIdAsync(It.IsAny<int>()), Times.Never);
    }

    // ---------- Create ----------

    [Fact]
    public async Task CreateAsync_ValidRequest_SavesCourseWithNormalisedCode()
    {
        // Arrange
        Course? saved = null;
        _courseRepo.Setup(r => r.CodeExistsAsync("CSE330", null)).ReturnsAsync(false);
        _courseRepo.Setup(r => r.AddAsync(It.IsAny<Course>()))
                   .Callback<Course>(c => saved = c)
                   .ReturnsAsync((Course c) => { c.CourseId = 10; c.Department = TestData.Cse; return c; });

        // Act
        var result = await _sut.CreateAsync(TestData.ValidRequest("  cse330 "), createdByUserId: 1);

        // Assert
        Assert.Equal(10, result.CourseId);
        Assert.Equal("CSE330", result.CourseCode);
        Assert.NotNull(saved);
        Assert.Equal(1, saved!.CreatedByUserId);
        _courseRepo.Verify(r => r.AddAsync(It.IsAny<Course>()), Times.Once);
    }

    [Fact]
    public async Task CreateAsync_NullRequest_ThrowsArgumentNullException()
    {
        await Assert.ThrowsAsync<ArgumentNullException>(() => _sut.CreateAsync(null!, 1));
    }

    [Fact]
    public async Task CreateAsync_DuplicateCode_ThrowsConflict()
    {
        _courseRepo.Setup(r => r.CodeExistsAsync("CSE330", null)).ReturnsAsync(true);

        var ex = await Assert.ThrowsAsync<ConflictException>(() => _sut.CreateAsync(TestData.ValidRequest(), 1));

        Assert.Contains("already exists", ex.Message);
        _courseRepo.Verify(r => r.AddAsync(It.IsAny<Course>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_UnknownDepartment_ThrowsBadRequest()
    {
        var request = TestData.ValidRequest();
        request.DepartmentId = 42;
        _deptRepo.Setup(r => r.ExistsAsync(42)).ReturnsAsync(false);

        await Assert.ThrowsAsync<BadRequestException>(() => _sut.CreateAsync(request, 1));
    }

    [Theory]
    [InlineData(0, 50)]    // credits too low
    [InlineData(11, 50)]   // credits too high
    [InlineData(3, 0)]     // capacity too low
    [InlineData(3, 501)]   // capacity too high
    public async Task CreateAsync_OutOfRangeValues_ThrowsBadRequest(int credits, int capacity)
    {
        var request = TestData.ValidRequest();
        request.Credits = credits;
        request.Capacity = capacity;

        await Assert.ThrowsAsync<BadRequestException>(() => _sut.CreateAsync(request, 1));
    }

    [Fact]
    public async Task CreateAsync_BlankTitle_ThrowsBadRequest()
    {
        var request = TestData.ValidRequest();
        request.Title = "   ";

        await Assert.ThrowsAsync<BadRequestException>(() => _sut.CreateAsync(request, 1));
    }

    [Fact]
    public async Task CreateAsync_WhenDatabaseFails_ThrowsConflict()
    {
        // Exception handling: a DbUpdateException from the data layer is translated into a friendly error.
        _courseRepo.Setup(r => r.CodeExistsAsync(It.IsAny<string>(), null)).ReturnsAsync(false);
        _courseRepo.Setup(r => r.AddAsync(It.IsAny<Course>())).ThrowsAsync(new DbUpdateException("unique index violated"));

        await Assert.ThrowsAsync<ConflictException>(() => _sut.CreateAsync(TestData.ValidRequest(), 1));
    }

    // ---------- Update ----------

    [Fact]
    public async Task UpdateAsync_ExistingCourse_UpdatesFields()
    {
        var existing = TestData.Course(5, "CSE101");
        _courseRepo.Setup(r => r.GetByIdAsync(5)).ReturnsAsync(existing);
        _courseRepo.Setup(r => r.CodeExistsAsync("CSE330", 5)).ReturnsAsync(false);

        var result = await _sut.UpdateAsync(5, TestData.ValidRequest());

        Assert.Equal("Cloud Computing", result.Title);
        Assert.Equal("CSE330", result.CourseCode);
        Assert.NotNull(existing.UpdatedAt);
        _courseRepo.Verify(r => r.UpdateAsync(existing), Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_UnknownCourse_ThrowsNotFound()
    {
        _courseRepo.Setup(r => r.GetByIdAsync(77)).ReturnsAsync((Course?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.UpdateAsync(77, TestData.ValidRequest()));
        _courseRepo.Verify(r => r.UpdateAsync(It.IsAny<Course>()), Times.Never);
    }

    // ---------- Delete ----------

    [Fact]
    public async Task DeleteAsync_ExistingCourse_CallsRepositoryDelete()
    {
        var existing = TestData.Course(3);
        _courseRepo.Setup(r => r.GetByIdAsync(3)).ReturnsAsync(existing);

        await _sut.DeleteAsync(3);

        _courseRepo.Verify(r => r.DeleteAsync(existing), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_UnknownCourse_ThrowsNotFound()
    {
        _courseRepo.Setup(r => r.GetByIdAsync(It.IsAny<int>())).ReturnsAsync((Course?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.DeleteAsync(123));
    }

    [Fact]
    public async Task DeleteAsync_RepositoryThrows_ExceptionPropagates()
    {
        _courseRepo.Setup(r => r.GetByIdAsync(3)).ReturnsAsync(TestData.Course(3));
        _courseRepo.Setup(r => r.DeleteAsync(It.IsAny<Course>())).ThrowsAsync(new InvalidOperationException("connection lost"));

        var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => _sut.DeleteAsync(3));
        Assert.Equal("connection lost", ex.Message);
    }
}
