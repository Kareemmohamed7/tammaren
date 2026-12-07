using Microsoft.EntityFrameworkCore;

namespace Tammaren.Api;

public class User
{
    public int Id { get; set; }
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = "Member";   // Member | Trainer | Owner | Admin
    public bool IsActive { get; set; } = true;
    public int? MemberId { get; set; }
    public int? TrainerId { get; set; }
}

public class Member
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int? Age { get; set; }
    public double? HeightCm { get; set; }
    public double? WeightKg { get; set; }
    public string? Goal { get; set; }
    public string? Level { get; set; }
    public int? DaysPerWeek { get; set; }
    public int? TrainerId { get; set; }
    public string ConditionsCsv { get; set; } = "";   // bp,diabetes
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public List<Measurement> Measurements { get; set; } = new();
}

public class Measurement
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public DateTime MeasuredAt { get; set; } = DateTime.UtcNow;
    public double WeightKg { get; set; }
    public double? WaistCm { get; set; }
    public double? ChestCm { get; set; }
    public double? ArmCm { get; set; }
}

public class Trainer
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Name { get; set; } = "";
    public string? Title { get; set; }
    public string? Specialty { get; set; }
    public string? Bio { get; set; }
    public int Years { get; set; }
    public double Rating { get; set; }
    public double Price { get; set; }
    public string? Image { get; set; }
    public string AvailabilityJson { get; set; } = "[]";
}

public class Exercise
{
    public int Id { get; set; }
    public string Key { get; set; } = "";           // نفس معرف الواجهة (barbell-squat)
    public string NameAr { get; set; } = "";
    public string? NameEn { get; set; }
    public string Category { get; set; } = "";
    public string Muscle { get; set; } = "";
    public string? Equipment { get; set; }
    public string Level { get; set; } = "beginner";
    public string VideoPath { get; set; } = "";
    public string? PosterPath { get; set; }
    public int DefaultSets { get; set; } = 3;
    public string DefaultReps { get; set; } = "10";
    public int DefaultRestSec { get; set; } = 90;
    public string StepsJson { get; set; } = "[]";
    public string MistakesJson { get; set; } = "[]";
    public string? SafetyNote { get; set; }
    public string? Credit { get; set; }
}

public class TrainingPlan
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public string Goal { get; set; } = "fitness";
    public string GoalName { get; set; } = "";
    public int DaysPerWeek { get; set; }
    public int DailyCalories { get; set; }
    public int ProteinGrams { get; set; }
    public double Bmi { get; set; }
    public string NotesJson { get; set; } = "[]";
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<PlanDay> Days { get; set; } = new();
}

public class PlanDay
{
    public int Id { get; set; }
    public int TrainingPlanId { get; set; }
    public int DayIndex { get; set; }
    public string Title { get; set; } = "";
    public List<PlanExercise> Exercises { get; set; } = new();
}

public class PlanExercise
{
    public int Id { get; set; }
    public int PlanDayId { get; set; }
    public int ExerciseId { get; set; }
    public int Sets { get; set; }
    public string Reps { get; set; } = "";
    public int RestSec { get; set; }
}

public class WorkoutSession
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public string DayTitle { get; set; } = "";
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public int DurationMin { get; set; }
    public string? Note { get; set; }
    public List<WorkoutSet> Sets { get; set; } = new();
}

public class WorkoutSet
{
    public int Id { get; set; }
    public int WorkoutSessionId { get; set; }
    public int ExerciseId { get; set; }
    public int Reps { get; set; }
    public double WeightKg { get; set; }
}

public class Booking
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public int? TrainerId { get; set; }
    public string Service { get; set; } = "training";
    public DateTime Date { get; set; }
    public string Time { get; set; } = "";
    public string Status { get; set; } = "confirmed";
    public string Code { get; set; } = "";
    public double Price { get; set; }
}

public class Subscription
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public string Plan { get; set; } = "monthly";
    public double Price { get; set; }
    public DateTime Start { get; set; }
    public DateTime End { get; set; }
    public string Status { get; set; } = "active";
}

public class Payment
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public double Amount { get; set; }
    public string Method { get; set; } = "cash";
    public string Kind { get; set; } = "subscription";
    public DateTime PaidAt { get; set; } = DateTime.UtcNow;
    public string InvoiceNo { get; set; } = "";
}

public class Attendance
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public DateTime Date { get; set; } = DateTime.UtcNow.Date;
    public string CheckIn { get; set; } = "";
}

public class TrainerNote
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public int? TrainerId { get; set; }
    public string Kind { get; set; } = "weekly-review";
    public string Body { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Notification
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Title { get; set; } = "";
    public string? Body { get; set; }
    public bool IsRead { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Service
{
    public int Id { get; set; }
    public string Key { get; set; } = "";
    public string NameAr { get; set; } = "";
    public double Price { get; set; }
    public int Minutes { get; set; }
    public string? Desc { get; set; }
}

public class KnowledgeEntry
{
    public int Id { get; set; }
    public string Topic { get; set; } = "";
    public string Keywords { get; set; } = "";
    public string Answer { get; set; } = "";
}

public class AuditLog
{
    public long Id { get; set; }
    public int? UserId { get; set; }
    public string Action { get; set; } = "";
    public string Entity { get; set; } = "";
    public string? EntityId { get; set; }
    public DateTime At { get; set; } = DateTime.UtcNow;
}

public class AppDb : DbContext
{
    public AppDb(DbContextOptions<AppDb> o) : base(o) { }
    public DbSet<User> Users => Set<User>();
    public DbSet<Member> Members => Set<Member>();
    public DbSet<Measurement> Measurements => Set<Measurement>();
    public DbSet<Trainer> Trainers => Set<Trainer>();
    public DbSet<Exercise> Exercises => Set<Exercise>();
    public DbSet<TrainingPlan> Plans => Set<TrainingPlan>();
    public DbSet<PlanDay> PlanDays => Set<PlanDay>();
    public DbSet<PlanExercise> PlanExercises => Set<PlanExercise>();
    public DbSet<WorkoutSession> Workouts => Set<WorkoutSession>();
    public DbSet<WorkoutSet> WorkoutSets => Set<WorkoutSet>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Subscription> Subscriptions => Set<Subscription>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Attendance> Attendance => Set<Attendance>();
    public DbSet<TrainerNote> TrainerNotes => Set<TrainerNote>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<KnowledgeEntry> Knowledge => Set<KnowledgeEntry>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
}
