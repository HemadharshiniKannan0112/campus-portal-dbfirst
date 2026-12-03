# Campus Portal — Entity Framework **Database First** Full-Stack Web App

A Windows web application for managing academic **course records**, built with
**ASP.NET Core Web API (.NET 9) + Entity Framework Core Database First + SQL Server + React**.

* The **database is the source of truth**: tables are created in SQL Server first (`database/*.sql`),
  then EF Core **reverse-engineers** the C# entity classes and `DbContext` with **Scaffold-DbContext**.
* **Students** register, sign in and **read** courses and departments.
* **Teachers** register, sign in and perform full **CRUD** on course records.
* **JWT** authentication; passwords stored only as **BCrypt hashes**.
* Tested with **xUnit + Moq** (backend) and **Jest + React Testing Library** (frontend).

---

## 1. Solution layout

```
CampusPortal-DbFirst/
├── CampusPortal.DbFirst.sln            ← open this in Visual Studio
├── dotnet-tools.json                   ← local dotnet-ef tool (dotnet tool restore)
├── database/
│   ├── 01_CreateDatabase.sql           ← database, tables, PK/FK/UNIQUE/CHECK constraints, indexes, view
│   ├── 02_SeedData.sql                 ← departments, demo accounts, courses
│   └── 03_SampleQueries.sql            ← joins, subqueries, aggregates for SSMS practice
├── src/CampusPortal.Api/               ← ASP.NET Core Web API (MVC controllers)
│   ├── Data/CampusPortalDbContext.cs   ← SCAFFOLDED DbContext (Fluent API mapping of the existing tables)
│   ├── Models/Course.cs, Department.cs, User.cs, VwCourseDetail.cs   ← SCAFFOLDED entities
│   ├── Models/Metadata/ModelMetadata.cs  ← Data Annotations added to scaffolded classes (survive re-scaffolding)
│   ├── Models/Roles.cs                 ← Student / Teacher role names
│   ├── DTOs/  Repositories/  Services/  Controllers/  Middleware/
│   ├── Properties/launchSettings.json  ← IIS Express profile (default)
│   ├── appsettings.json                ← connection string + JWT settings
│   └── web.config                      ← IIS hosting
├── tests/CampusPortal.Api.Tests/       ← xUnit + Moq unit tests (47 tests)
└── frontend/                           ← React 18 + Vite + Axios + React Router
    └── src/__tests__/                  ← Jest + React Testing Library (38 tests)
```

```
React (Axios + JWT header) ──HTTP──► Controller ──► Service ──► Repository ──► CampusPortalDbContext (scaffolded) ──► SQL Server
```

## 2. Prerequisites

| Tool | Version |
|---|---|
| Visual Studio Community 2022 (17.12 or newer) or 2026, with **ASP.NET and web development** | latest |
| .NET SDK | **9.0** |
| SQL Server **LocalDB** / Express / Developer + **SQL Server Management Studio (SSMS)** | 2019+ |
| Node.js | **20, 22 or 24** |
| Git + GitHub account | latest |

## 3. Run it (step by step)

### 3.1 Create the database in SQL Server (database first!)

1. Open **SSMS** and connect to `(localdb)\MSSQLLocalDB` (or `.\SQLEXPRESS`).
2. **File → Open → File…** `database/01_CreateDatabase.sql` → **Execute (F5)**.
3. Open `database/02_SeedData.sql` → **Execute**.
4. (Optional) run `database/03_SampleQueries.sql` to explore joins and subqueries.

You now have `CampusPortalDbFirstDb` with tables **Users, Departments, Courses** and the view **vw_CourseDetails**.

### 3.2 Connection string

`src/CampusPortal.Api/appsettings.json`:

```json
"ConnectionStrings": {
  "CampusPortalDb": "Server=(localdb)\\MSSQLLocalDB;Database=CampusPortalDbFirstDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
}
```

Change `Server=` to `.\\SQLEXPRESS` or your server name if you are not using LocalDB.

### 3.3 Scaffold-DbContext (reverse-engineer the database)

The scaffolded classes are **already included** in `Models/` and `Data/`, generated from the scripts above.
To regenerate them (for example after changing a table), run in
**Tools → NuGet Package Manager → Package Manager Console** (Default project: `CampusPortal.Api`):

```powershell
Scaffold-DbContext "Name=ConnectionStrings:CampusPortalDb" Microsoft.EntityFrameworkCore.SqlServer `
    -OutputDir Models -ContextDir Data -Context CampusPortalDbContext -NoOnConfiguring -Force
```

or with the .NET CLI from the solution folder:

```powershell
dotnet tool restore
dotnet ef dbcontext scaffold "Name=ConnectionStrings:CampusPortalDb" Microsoft.EntityFrameworkCore.SqlServer `
    --project src/CampusPortal.Api --output-dir Models --context-dir Data --context CampusPortalDbContext --no-onconfiguring --force
```

`-Force` overwrites `Course.cs`, `Department.cs`, `User.cs`, `VwCourseDetail.cs` and `CampusPortalDbContext.cs`.
Your own code stays untouched because it lives in separate files (`Models/Metadata/ModelMetadata.cs`, `Models/Roles.cs`,
DTOs, services). **Never** change the schema from C#: change it in SQL Server, then re-scaffold.

Example schema change:

```sql
ALTER TABLE dbo.Courses ADD Room NVARCHAR(20) NULL;
```
then re-run Scaffold-DbContext → `Course.Room` appears, and you can add it to the DTOs and the React form.

### 3.4 Start the Web API on IIS Express

1. Open `CampusPortal.DbFirst.sln` in Visual Studio.
2. **CampusPortal.Api → Set as Startup Project**, select the **IIS Express** profile, press **F5**.
3. The API runs at **https://localhost:44386** (the browser opens `/openapi/v1.json`).

CLI alternative: `dotnet run --project src/CampusPortal.Api --launch-profile https` → https://localhost:7181

### 3.5 Start the React frontend

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:3001**. Vite forwards `/api/...` to `https://localhost:44386`.
For the Kestrel profile: `$env:API_URL="https://localhost:7181"; npm run dev`.

> The Code First project uses ports 44385 / 3000 and this one 44386 / 3001, so both can run side by side.

### 3.6 Demo accounts

| Role | Email | Password |
|---|---|---|
| Teacher (full CRUD) | `teacher@campus.edu` | `Teacher@123` |
| Student (read only) | `student@campus.edu` | `Student@123` |

## 4. Features ↔ assignment requirements

| Requirement | Where it is implemented |
|---|---|
| Database & tables created first in SQL Server | `database/01_CreateDatabase.sql`, `02_SeedData.sql` |
| Scaffold-DbContext reverse-engineers entities + DbContext | `Data/CampusPortalDbContext.cs`, `Models/*.cs` (command in §3.3) |
| Schema changes made in SQL Server, then re-scaffolded | §3.3 workflow; custom code kept out of generated files |
| Data Annotations added to scaffolded classes | `Models/Metadata/ModelMetadata.cs` (`[ModelMetadataType]` buddy classes) |
| Connection string in appsettings.json | `ConnectionStrings:CampusPortalDb` (scaffold uses `Name=` syntax) |
| JWT authentication | `Services/TokenService.cs`, `Program.cs` |
| Role-based authorization (Student read / Teacher CRUD) | `[Authorize(Roles = …)]` on `CoursesController`; `CK_Users_Designation` in SQL |
| Hashed passwords | `Services/PasswordHasher.cs` (BCrypt) |
| Registration: Name, DOB, Designation, Email, Password | `POST /api/auth/register`, `RegisterPage.jsx` |
| CRUD | `CoursesController` + `CoursesPage.jsx` |
| React + Axios + JWT in HTTP header | `frontend/src/api/apiClient.js` |
| Role-based UI | `CoursesPage.jsx`, `CourseTable.jsx`, `RoleBadge.jsx` |
| xUnit + Moq (≥5 tests: valid, edge, exceptions) | `tests/CampusPortal.Api.Tests` — 47 tests |
| Jest (≥2 components/services: success, failure, role UI) | `frontend/src/__tests__` — 38 tests |
| IIS Express / IIS deployment | `launchSettings.json`, `web.config`, §7 |
| ER diagram, normalization, joins & subqueries | §5, `03_SampleQueries.sql`, `vw_CourseDetails` |

## 5. Database design (ER diagram)

```mermaid
erDiagram
    Users ||--o{ Courses : "FK_Courses_Users_CreatedBy (ON DELETE SET NULL)"
    Departments ||--o{ Courses : "FK_Courses_Departments (NO ACTION)"
    Users {
        int UserId PK
        nvarchar FullName
        date DateOfBirth
        nvarchar Designation "CHECK Student|Teacher"
        nvarchar Email UK
        nvarchar PasswordHash
        datetime2 CreatedAt "DEFAULT SYSUTCDATETIME()"
    }
    Departments {
        int DepartmentId PK
        nvarchar Code UK
        nvarchar Name UK
        nvarchar Description
    }
    Courses {
        int CourseId PK
        nvarchar CourseCode UK
        nvarchar Title
        nvarchar Description
        int Credits "CHECK 1-10"
        int Capacity "CHECK 1-500"
        nvarchar InstructorName
        date StartDate
        int DepartmentId FK
        int CreatedByUserId FK
        datetime2 CreatedAt
        datetime2 UpdatedAt
    }
```

Third normal form: department data is stored once and referenced by `DepartmentId`;
user details are referenced by `CreatedByUserId`.

## 6. REST API

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | anonymous | Create Student/Teacher account, returns JWT |
| POST | `/api/auth/login` | anonymous | Returns JWT |
| GET | `/api/auth/me` | signed in | Current user |
| GET | `/api/courses?search=&departmentId=` | Student, Teacher | List (JOIN with Departments, Users) |
| GET | `/api/courses/{id}` | Student, Teacher | One course |
| POST | `/api/courses` | **Teacher** | Create |
| PUT | `/api/courses/{id}` | **Teacher** | Update |
| DELETE | `/api/courses/{id}` | **Teacher** | Delete |
| GET | `/api/departments` | signed in | Departments with course counts |
| GET | `/api/dashboard/stats` | signed in | Dashboard figures |

Errors come back as JSON ProblemDetails: `400`, `401`, `403` (Student trying to write), `404`, `409` (duplicate).

## 7. Testing

### Backend — xUnit + Moq
```powershell
dotnet test tests/CampusPortal.Api.Tests
```
Repositories are mocked with Moq (no database needed). Covers CRUD with valid inputs, edge cases
(null, zero/negative ids, out-of-range credits/capacity, duplicate codes, unknown department),
exception handling (`DbUpdateException` → 409, unexpected → 500 without leaking details),
authentication (hashing, wrong password, duplicate email, invalid designation) and role rules.

### Frontend — Jest + React Testing Library
```powershell
cd frontend
npm test            # npm run test:coverage for a coverage report
```
Covers services (`courseService`, `authService`, `apiClient`) and components (`CourseTable`, `CoursesPage`,
`LoginPage`, `Navbar`) for successful responses, error responses and Student vs Teacher rendering. API calls are mocked with Jest.

Regression testing: re-run both suites after every change.

## 8. Deploy to local IIS

1. Enable IIS and install the **ASP.NET Core 9 Hosting Bundle**.
2. `dotnet publish src/CampusPortal.Api -c Release -o C:\inetpub\CampusPortalDbFirstApi` (or VS **Publish → Folder**).
3. IIS Manager → **Add Website** → that folder, a free port, App Pool **No Managed Code**.
4. Grant the app-pool identity access to the database (or use a SQL login).
5. `cd frontend && npm run build`, host `dist/` as a second site; set `API_BASE_URL` in `src/config.js`
   and add the site to `Cors:AllowedOrigins`.

## 9. Git + GitHub

```powershell
git init
git add .
git commit -m "Campus Portal - EF Core Database First"
git branch -M main
git remote add origin https://github.com/<your-user>/campus-portal-dbfirst.git
git push -u origin main
```

## 10. Security notes

* Change `Jwt:Key` (≥ 32 characters) before deploying.
* The API enforces roles on every write; hidden buttons are only a usability feature.
