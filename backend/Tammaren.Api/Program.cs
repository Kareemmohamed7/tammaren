using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Tammaren.Api;

var builder = WebApplication.CreateBuilder(args);

var provider = builder.Configuration["Database:Provider"] ?? "SqlServer";
builder.Services.AddDbContext<AppDb>(o =>
{
    if (provider.Equals("Sqlite", StringComparison.OrdinalIgnoreCase))
        o.UseSqlite(builder.Configuration.GetConnectionString("Sqlite") ?? "Data Source=tammaren.db");
    else
        o.UseSqlServer(builder.Configuration.GetConnectionString("SqlServer"));
});
builder.Services.AddScoped<AssistantService>();
builder.Services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();

var jwtKey = builder.Configuration["Jwt:Key"] ?? "TAMMAREN_DEV_KEY_CHANGE_ME_1234567890";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "Tammaren";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o => o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true, ValidateAudience = false, ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
    });
builder.Services.AddAuthorization();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

/* ---------------- helpers ---------------- */
string Token(User u)
{
    var claims = new List<Claim>
    {
        new(ClaimTypes.NameIdentifier, u.Id.ToString()),
        new(ClaimTypes.Name, u.FullName),
        new(ClaimTypes.Email, u.Email),
        new(ClaimTypes.Role, u.Role)
    };
    if (u.MemberId != null) claims.Add(new("memberId", u.MemberId.ToString()!));
    if (u.TrainerId != null) claims.Add(new("trainerId", u.TrainerId.ToString()!));
    var creds = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)), SecurityAlgorithms.HmacSha256);
    var t = new JwtSecurityToken(jwtIssuer, null, claims, expires: DateTime.UtcNow.AddDays(7), signingCredentials: creds);
    return new JwtSecurityTokenHandler().WriteToken(t);
}

int? ClaimInt(ClaimsPrincipal p, string type)
    => int.TryParse(p.FindFirst(type)?.Value, out var v) ? v : null;

string Role(ClaimsPrincipal p) => p.FindFirst(ClaimTypes.Role)?.Value ?? "";

/* ---------------- auth ---------------- */
app.MapGet("/api/health", () => Results.Ok(new { ok = true, service = "tammaren", time = DateTime.UtcNow })).AllowAnonymous();

app.MapPost("/api/auth/login", async (LoginDto dto, AppDb db, IPasswordHasher<User> hasher) =>
{
    var user = await db.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower().Trim());
    if (user == null || !user.IsActive) return Results.Json(new { message = "بيانات الدخول غير صحيحة", code = "UNAUTHENTICATED" }, statusCode: 401);
    var res = hasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password);
    if (res == PasswordVerificationResult.Failed) return Results.Json(new { message = "بيانات الدخول غير صحيحة", code = "UNAUTHENTICATED" }, statusCode: 401);
    db.AuditLogs.Add(new AuditLog { UserId = user.Id, Action = "login", Entity = "User", EntityId = user.Id.ToString() });
    await db.SaveChangesAsync();
    return Results.Ok(new
    {
        token = Token(user),
        user = new { userId = user.Id, name = user.FullName, email = user.Email, role = user.Role, memberId = user.MemberId, trainerId = user.TrainerId }
    });
});

app.MapGet("/api/auth/me", async (ClaimsPrincipal p, AppDb db) =>
{
    var id = ClaimInt(p, ClaimTypes.NameIdentifier);
    var u = await db.Users.FindAsync(id);
    return u == null ? Results.Unauthorized() : Results.Ok(new { user = new { userId = u.Id, name = u.FullName, email = u.Email, role = u.Role, memberId = u.MemberId, trainerId = u.TrainerId } });
}).RequireAuthorization();

app.MapPost("/api/auth/logout", () => Results.NoContent()).RequireAuthorization();

app.MapGet("/api/auth/demo-accounts", () => Results.Ok(new[]
{
    new { role = "member", email = "member@smartgym.app", label = "عضو" },
    new { role = "trainer", email = "t1@smartgym.app", label = "مدرب" },
    new { role = "owner", email = "owner@smartgym.app", label = "صاحب الجيم" },
    new { role = "admin", email = "admin@smartgym.app", label = "مدير النظام" }
}));

/* ---------------- member ---------------- */
app.MapGet("/api/me/profile", async (ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    if (mid == null) return Results.Forbid();
    var m = await db.Members.Include(x => x.Measurements).FirstOrDefaultAsync(x => x.Id == mid);
    if (m == null) return Results.NotFound();
    var sub = await db.Subscriptions.Where(s => s.MemberId == m.Id).OrderByDescending(s => s.End).FirstOrDefaultAsync();
    var tr = m.TrainerId == null ? null : await db.Trainers.FindAsync(m.TrainerId);
    var u = await db.Users.FindAsync(m.UserId);
    return Results.Ok(new
    {
        id = m.Id, name = u!.FullName, phone = u.Phone, age = m.Age, height = m.HeightCm, weight = m.WeightKg,
        goal = m.Goal, level = m.Level, daysPerWeek = m.DaysPerWeek,
        conditions = m.ConditionsCsv.Split(',', StringSplitOptions.RemoveEmptyEntries),
        measurements = m.Measurements.OrderBy(x => x.MeasuredAt).Select(x => new { date = x.MeasuredAt, weight = x.WeightKg, waist = x.WaistCm, chest = x.ChestCm, arm = x.ArmCm }),
        subscription = sub == null ? null : new { plan = sub.Plan, start = sub.Start, end = sub.End, status = sub.Status, price = sub.Price },
        trainer = tr == null ? null : new { id = tr.Id, name = tr.Name, title = tr.Title, image = tr.Image, price = tr.Price }
    });
}).RequireAuthorization("Member");

app.MapPut("/api/me/profile", async (ProfileDto dto, ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    var m = await db.Members.FindAsync(mid);
    if (m == null) return Results.NotFound();
    m.Age = dto.Age; m.HeightCm = dto.Height; m.WeightKg = dto.Weight; m.Goal = dto.Goal;
    m.Level = dto.Level; m.DaysPerWeek = dto.DaysPerWeek;
    m.ConditionsCsv = string.Join(",", dto.Conditions ?? new List<string>());
    var u = await db.Users.FindAsync(m.UserId);
    if (u != null) { u.FullName = dto.Name ?? u.FullName; u.Phone = dto.Phone ?? u.Phone; }
    await db.SaveChangesAsync();
    return Results.Ok(new { ok = true });
}).RequireAuthorization("Member");

app.MapPost("/api/me/measurements", async (MeasurementDto dto, ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    db.Measurements.Add(new Measurement { MemberId = mid!.Value, WeightKg = dto.Weight, WaistCm = dto.Waist, ChestCm = dto.Chest, ArmCm = dto.Arm });
    var m = await db.Members.FindAsync(mid);
    if (m != null) m.WeightKg = dto.Weight;
    await db.SaveChangesAsync();
    return Results.Ok(new { ok = true });
}).RequireAuthorization("Member");

app.MapGet("/api/me/notifications", async (ClaimsPrincipal p, AppDb db) =>
{
    var uid = ClaimInt(p, ClaimTypes.NameIdentifier);
    var list = await db.Notifications.Where(n => n.UserId == uid).OrderByDescending(n => n.CreatedAt).ToListAsync();
    return Results.Ok(list);
}).RequireAuthorization();

/* ---------------- plan ---------------- */
app.MapGet("/api/me/plan", async (ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    var plan = await db.Plans.Include(x => x.Days).ThenInclude(d => d.Exercises)
        .Where(x => x.MemberId == mid && x.IsActive).OrderByDescending(x => x.CreatedAt).FirstOrDefaultAsync();
    return plan == null ? Results.Ok(null) : Results.Ok(Shape(plan));
}).RequireAuthorization("Member");

app.MapPost("/api/me/plan/generate", async (ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    var member = await db.Members.FindAsync(mid);
    if (member == null) return Results.NotFound();
    var library = await db.Exercises.ToListAsync();
    foreach (var old in db.Plans.Where(x => x.MemberId == mid)) old.IsActive = false;
    var plan = PlanService.Generate(member, library);
    db.Plans.Add(plan);
    await db.SaveChangesAsync();
    var saved = await db.Plans.Include(x => x.Days).ThenInclude(d => d.Exercises).FirstAsync(x => x.Id == plan.Id);
    return Results.Ok(Shape(saved));
}).RequireAuthorization("Member");

/* ---------------- catalog ---------------- */
app.MapGet("/api/exercises", async (AppDb db) => Results.Ok(await db.Exercises.OrderBy(e => e.Id).ToListAsync())).RequireAuthorization();
app.MapGet("/api/exercises/{id:int}", async (int id, AppDb db) =>
    await db.Exercises.FindAsync(id) is { } e ? Results.Ok(e) : Results.NotFound()).RequireAuthorization();
app.MapGet("/api/trainers", async (AppDb db) => Results.Ok(await db.Trainers.ToListAsync())).RequireAuthorization();
app.MapGet("/api/trainers/{id:int}", async (int id, AppDb db) =>
    await db.Trainers.FindAsync(id) is { } t ? Results.Ok(t) : Results.NotFound()).RequireAuthorization();
app.MapGet("/api/services", async (AppDb db) => Results.Ok(await db.Services.ToListAsync())).RequireAuthorization();

/* ---------------- bookings ---------------- */
app.MapGet("/api/bookings", async (ClaimsPrincipal p, AppDb db) =>
{
    var role = Role(p);
    var mid = ClaimInt(p, "memberId");
    var tid = ClaimInt(p, "trainerId");
    var q = db.Bookings.AsQueryable();
    if (role == "Member") q = q.Where(b => b.MemberId == mid);
    if (role == "Trainer") q = q.Where(b => b.TrainerId == tid);
    var list = await q.OrderByDescending(b => b.Date).ToListAsync();
    return Results.Ok(list);
}).RequireAuthorization();

app.MapPost("/api/bookings", async (BookingDto dto, ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    if (dto.TrainerId != null && await db.Bookings.AnyAsync(b => b.TrainerId == dto.TrainerId && b.Date.Date == dto.Date.Date && b.Time == dto.Time && b.Status != "cancelled"))
        return Results.Json(new { message = "الميعاد ده محجوز، اختار وقت تاني", code = "SLOT_TAKEN" }, statusCode: 409);
    var svc = await db.Services.FirstOrDefaultAsync(s => s.Key == dto.Service);
    var booking = new Booking
    {
        MemberId = mid!.Value, TrainerId = dto.TrainerId, Service = dto.Service, Date = dto.Date, Time = dto.Time,
        Status = "confirmed", Code = "SG-" + Random.Shared.Next(1000, 9999), Price = svc?.Price ?? 0
    };
    db.Bookings.Add(booking);
    db.Payments.Add(new Payment { MemberId = mid.Value, Amount = booking.Price, Method = "wallet", Kind = "service", InvoiceNo = "INV-" + Random.Shared.Next(10000, 99999) });
    await db.SaveChangesAsync();
    return Results.Ok(booking);
}).RequireAuthorization("Member");

app.MapPost("/api/bookings/{id:int}/cancel", async (int id, ClaimsPrincipal p, AppDb db) =>
{
    var b = await db.Bookings.FindAsync(id);
    if (b == null) return Results.NotFound();
    if (Role(p) == "Member" && b.MemberId != ClaimInt(p, "memberId")) return Results.Forbid();
    b.Status = "cancelled";
    await db.SaveChangesAsync();
    return Results.Ok(b);
}).RequireAuthorization();

/* ---------------- workouts & reviews ---------------- */
app.MapPost("/api/workouts", async (WorkoutDto dto, ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    var s = new WorkoutSession { MemberId = mid!.Value, DayTitle = dto.DayTitle, DurationMin = dto.DurationMin, Note = dto.Note };
    foreach (var ex in dto.Exercises ?? new())
        foreach (var set in ex.Sets)
            s.Sets.Add(new WorkoutSet { ExerciseId = ex.ExerciseId, Reps = set.Reps, WeightKg = set.Weight });
    db.Workouts.Add(s);
    db.Attendance.Add(new Attendance { MemberId = mid.Value, CheckIn = DateTime.Now.ToString("HH:mm") });
    await db.SaveChangesAsync();
    return Results.Ok(new { id = s.Id });
}).RequireAuthorization("Member");

app.MapGet("/api/workouts", async (ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    var q = db.Workouts.Include(w => w.Sets).AsQueryable();
    if (Role(p) == "Member") q = q.Where(w => w.MemberId == mid);
    return Results.Ok(await q.OrderByDescending(w => w.StartedAt).ToListAsync());
}).RequireAuthorization();

app.MapGet("/api/reviews", async (ClaimsPrincipal p, AppDb db) =>
{
    var mid = ClaimInt(p, "memberId");
    var tid = ClaimInt(p, "trainerId");
    var q = db.TrainerNotes.Where(n => n.Kind == "weekly-review");
    if (Role(p) == "Member") q = q.Where(n => n.MemberId == mid);
    if (Role(p) == "Trainer") q = q.Where(n => n.TrainerId == tid);
    return Results.Ok(await q.OrderByDescending(n => n.CreatedAt).ToListAsync());
}).RequireAuthorization();

app.MapPost("/api/reviews", async (ReviewDto dto, ClaimsPrincipal p, AppDb db) =>
{
    if (Role(p) is not ("Trainer" or "Admin")) return Results.Forbid();
    var n = new TrainerNote { MemberId = dto.MemberId, TrainerId = ClaimInt(p, "trainerId"), Body = dto.Text };
    db.TrainerNotes.Add(n);
    var member = await db.Members.FindAsync(dto.MemberId);
    if (member != null) db.Notifications.Add(new Notification { UserId = member.UserId, Title = "مراجعة أسبوعية جديدة", Body = "المدرب بعت لك ملاحظات الأسبوع." });
    await db.SaveChangesAsync();
    return Results.Ok(n);
}).RequireAuthorization();

app.MapGet("/api/trainer/members", async (ClaimsPrincipal p, AppDb db) =>
{
    var tid = ClaimInt(p, "trainerId");
    var q = db.Members.AsQueryable();
    if (Role(p) == "Trainer") q = q.Where(m => m.TrainerId == tid);
    return Results.Ok(await q.ToListAsync());
}).RequireAuthorization();

/* ---------------- admin & owner ---------------- */
app.MapGet("/api/admin/dashboard", async (ClaimsPrincipal p, AppDb db) =>
{
    if (Role(p) is not ("Admin" or "Owner" or "Trainer")) return Results.Forbid();
    var now = DateTime.UtcNow;
    var month = new DateTime(now.Year, now.Month, 1);
    var payments = await db.Payments.ToListAsync();
    var revenueByMonth = payments.GroupBy(x => new { x.PaidAt.Year, x.PaidAt.Month })
        .OrderBy(g => g.Key.Year).ThenBy(g => g.Key.Month)
        .Select(g => new { month = $"{g.Key.Year}-{g.Key.Month:00}", total = g.Sum(x => x.Amount) }).ToList();
    var byKind = payments.GroupBy(x => x.Kind).Select(g => new { type = g.Key, total = g.Sum(x => x.Amount) }).ToList();
    var subs = await db.Subscriptions.ToListAsync();
    var att = await db.Attendance.ToListAsync();
    var members = await db.Members.CountAsync();
    return Results.Ok(new
    {
        members,
        trainers = await db.Trainers.CountAsync(),
        activeSubscriptions = subs.Count(s => s.Status == "active" && s.End >= DateTime.UtcNow.Date),
        monthRevenue = payments.Where(x => x.PaidAt >= month).Sum(x => x.Amount),
        totalRevenue = payments.Sum(x => x.Amount),
        attendanceRate = members == 0 ? 0 : Math.Round(att.Count(a => a.Date >= DateTime.UtcNow.AddDays(-30)) / (double)(members * 30) * 100, 1),
        todayAttendance = att.Count(a => a.Date.Date == DateTime.UtcNow.Date),
        bookings = await db.Bookings.CountAsync(b => b.Status != "cancelled"),
        revenueByMonth, revenueByType = byKind,
        subscriptions = subs.GroupBy(s => s.Plan).Select(g => new { plan = g.Key, count = g.Count() }).ToList()
    });
}).RequireAuthorization();

app.MapGet("/api/members", async (ClaimsPrincipal p, AppDb db) =>
{
    var tid = ClaimInt(p, "trainerId");
    var q = db.Members.AsQueryable();
    if (Role(p) == "Trainer") q = q.Where(m => m.TrainerId == tid);
    var list = await q.ToListAsync();
    var users = await db.Users.ToListAsync();
    return Results.Ok(list.Select(m => new
    {
        id = m.Id, name = users.FirstOrDefault(u => u.Id == m.UserId)?.FullName, phone = users.FirstOrDefault(u => u.Id == m.UserId)?.Phone,
        age = m.Age, goal = m.Goal, level = m.Level, weight = m.WeightKg, height = m.HeightCm, trainerId = m.TrainerId,
        conditions = m.ConditionsCsv.Split(',', StringSplitOptions.RemoveEmptyEntries)
    }));
}).RequireAuthorization();

app.MapGet("/api/admin/trainers", async (AppDb db) =>
{
    var trainers = await db.Trainers.ToListAsync();
    var members = await db.Members.ToListAsync();
    return Results.Ok(trainers.Select(t => new { id = t.Id, name = t.Name, specialty = t.Specialty, years = t.Years, rating = t.Rating, price = t.Price, membersCount = members.Count(m => m.TrainerId == t.Id) }));
}).RequireAuthorization();

app.MapPost("/api/admin/trainers", async (TrainerDto dto, AppDb db) =>
{
    var errors = new List<string>();
    var name = (dto.Name ?? "").Trim();
    var specialty = (dto.Specialty ?? "").Trim();
    var phone = new string((dto.Phone ?? "").Where(char.IsDigit).ToArray());
    var services = (dto.Services ?? new List<string>()).Where(s => !string.IsNullOrWhiteSpace(s)).Distinct().ToList();
    if (services.Count == 0) services.Add("training");
    if (name.Length < 3) errors.Add("اسم المدرب مطلوب (٣ حروف على الأقل)");
    if (specialty.Length == 0) errors.Add("التخصص مطلوب");
    if (phone.Length < 10) errors.Add("رقم الموبايل مطلوب ويكون أرقام صحيحة (مثال: 01012345678)");
    if (errors.Count > 0) return Results.BadRequest(new { message = errors[0], errors });

    var days = new[] { "السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة" };
    var availability = days.Select(d => new { day = d, slots = new[] { "10:00", "12:00", "14:00", "16:00", "18:00", "20:00" } });
    var trainer = new Trainer
    {
        Name = name,
        Title = specialty,
        Specialty = specialty,
        Bio = string.IsNullOrWhiteSpace(dto.Bio) ? "مدرب جديد في فريق تمرّن." : dto.Bio!.Trim(),
        Image = string.IsNullOrWhiteSpace(dto.Image) ? "img/trainer-1.jpg" : dto.Image!.Trim(),
        Years = 0,
        Rating = 5,
        Price = dto.Price is > 0 ? dto.Price!.Value : 250,
        AvailabilityJson = JsonSerializer.Serialize(availability)
    };
    db.Trainers.Add(trainer);
    await db.SaveChangesAsync();
    return Results.Ok(new { id = trainer.Id, name = trainer.Name, title = trainer.Title, specialty = trainer.Specialty, phone, services, years = 0, rating = 5.0, price = trainer.Price, membersCount = 0, active = true });
}).RequireAuthorization("Admin", "Owner");

app.MapDelete("/api/admin/trainers/{id:int}", async (int id, AppDb db) =>
{
    var trainer = await db.Trainers.FirstOrDefaultAsync(t => t.Id == id);
    if (trainer == null) return Results.NotFound(new { message = "المدرب غير موجود بالفعل" });
    var today = DateTime.UtcNow.Date;
    var upcoming = await db.Bookings.CountAsync(b => b.TrainerId == id && b.Status != "cancelled" && b.Date >= today);
    if (upcoming > 0)
        return Results.BadRequest(new { code = "has_upcoming", upcoming, message = "مش ممكن نحذف " + trainer.Name + ": عنده " + upcoming + " حجز قادم. تقدر توقفه مؤقتًا بدل الحذف عشان تاريخه يفضل محفوظ." });
    db.Trainers.Remove(trainer);
    await db.SaveChangesAsync();
    return Results.Ok(new { deleted = true });
}).RequireAuthorization("Admin", "Owner");

app.MapPost("/api/admin/trainers/{id:int}/deactivate", async (int id, AppDb db) =>
{
    var trainer = await db.Trainers.FirstOrDefaultAsync(t => t.Id == id);
    if (trainer == null) return Results.NotFound(new { message = "المدرب غير موجود بالفعل" });
    trainer.Title = (trainer.Title ?? "") + " (موقوف)";
    await db.SaveChangesAsync();
    return Results.Ok(new { deactivated = true, id });
}).RequireAuthorization("Admin", "Owner");

app.MapGet("/api/subscriptions", async (AppDb db) =>
{
    var subs = await db.Subscriptions.ToListAsync();
    var users = await db.Users.ToListAsync();
    var members = await db.Members.ToListAsync();
    return Results.Ok(subs.Select(s => new { s.Id, s.MemberId, memberName = users.FirstOrDefault(u => u.Id == members.FirstOrDefault(m => m.Id == s.MemberId)?.UserId)?.FullName, s.Plan, s.Price, s.Start, s.End, s.Status }));
}).RequireAuthorization();

app.MapPost("/api/subscriptions", async (RenewDto dto, AppDb db) =>
{
    var prices = new Dictionary<string, double> { ["monthly"] = 600, ["quarterly"] = 1600, ["yearly"] = 5500 };
    var price = prices.GetValueOrDefault(dto.Plan, 600);
    var end = dto.Plan switch { "quarterly" => DateTime.UtcNow.AddMonths(3), "yearly" => DateTime.UtcNow.AddYears(1), _ => DateTime.UtcNow.AddMonths(1) };
    var sub = await db.Subscriptions.FirstOrDefaultAsync(s => s.MemberId == dto.MemberId);
    if (sub == null) { sub = new Subscription { MemberId = dto.MemberId }; db.Subscriptions.Add(sub); }
    sub.Plan = dto.Plan; sub.Price = price; sub.Start = DateTime.UtcNow; sub.End = end; sub.Status = "active";
    db.Payments.Add(new Payment { MemberId = dto.MemberId, Amount = price, Method = "cash", Kind = "subscription", InvoiceNo = "INV-" + Random.Shared.Next(10000, 99999) });
    await db.SaveChangesAsync();
    return Results.Ok(sub);
}).RequireAuthorization("Admin", "Owner");

app.MapGet("/api/payments", async (AppDb db) => Results.Ok(await db.Payments.OrderByDescending(p => p.PaidAt).ToListAsync())).RequireAuthorization("Admin", "Owner");
app.MapGet("/api/attendance", async (AppDb db) => Results.Ok(await db.Attendance.OrderByDescending(a => a.Date).Take(300).ToListAsync())).RequireAuthorization();
app.MapPost("/api/attendance", async (CheckInDto dto, AppDb db) =>
{
    var rec = new Attendance { MemberId = dto.MemberId, CheckIn = DateTime.Now.ToString("HH:mm") };
    db.Attendance.Add(rec);
    await db.SaveChangesAsync();
    return Results.Ok(rec);
}).RequireAuthorization("Admin", "Owner", "Trainer");

/* ---------------- assistant ---------------- */
app.MapPost("/api/assistant/ask", async (AskDto dto, ClaimsPrincipal p, AppDb db, AssistantService svc) =>
{
    var mid = ClaimInt(p, "memberId");
    Member? member = mid == null ? null : await db.Members.FindAsync(mid);
    TrainingPlan? plan = mid == null ? null : await db.Plans.Where(x => x.MemberId == mid && x.IsActive).OrderByDescending(x => x.CreatedAt).FirstOrDefaultAsync();
    return Results.Ok(await svc.AskAsync(dto.Question, member, plan));
}).RequireAuthorization();

/* ---------------- startup: db + seed ---------------- */
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDb>();
    db.Database.EnsureCreated();
    await Seed.RunAsync(db, app.Environment.ContentRootPath);
}

app.Run();

static object Shape(TrainingPlan plan) => new
{
    id = plan.Id,
    createdAt = plan.CreatedAt,
    goal = plan.Goal,
    goalName = plan.GoalName,
    daysPerWeek = plan.DaysPerWeek,
    dailyCalories = plan.DailyCalories,
    protein = plan.ProteinGrams,
    bmi = plan.Bmi,
    notes = JsonSerializer.Deserialize<List<string>>(plan.NotesJson) ?? new List<string>(),
    days = plan.Days.OrderBy(d => d.DayIndex).Select(d => new
    {
        id = "d" + d.DayIndex,
        day = d.Title,
        title = d.Title,
        exercises = d.Exercises.Select(x => new { exerciseId = x.ExerciseId, sets = x.Sets, reps = x.Reps, rest = x.RestSec })
    })
};

/* ---------------- DTOs ---------------- */
record LoginDto(string Email, string Password);
record ProfileDto(string? Name, string? Phone, int? Age, double? Height, double? Weight, string? Goal, string? Level, int? DaysPerWeek, List<string>? Conditions);
record MeasurementDto(double Weight, double? Waist, double? Chest, double? Arm);
record BookingDto(string Service, int? TrainerId, DateTime Date, string Time);
record WorkoutDto(string DayTitle, int DurationMin, string? Note, List<WorkoutExerciseDto>? Exercises);
record WorkoutExerciseDto(int ExerciseId, List<WorkoutSetDto> Sets);
record WorkoutSetDto(int Reps, double Weight);
record ReviewDto(int MemberId, string Text);
record RenewDto(int MemberId, string Plan);
record CheckInDto(int MemberId);
record AskDto(string Question);
record TrainerDto(string? Name, string? Specialty, string? Phone, string? Bio, string? Image, double? Price, List<string>? Services);
