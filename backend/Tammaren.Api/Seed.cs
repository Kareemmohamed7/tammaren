using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Tammaren.Api;

public static class Seed
{
    public static async Task RunAsync(AppDb db, string contentRoot)
    {
        if (await db.Users.AnyAsync()) return;

        var hasher = new PasswordHasher<User>();
        string H(string pw) => hasher.HashPassword(new User(), pw);

        var admin = new User { FullName = "مدير النظام", Email = "admin@tammaren.app", Phone = "01000000001", Role = "Admin" };
        var owner = new User { FullName = "صاحب الجيم", Email = "owner@tammaren.app", Phone = "01000000002", Role = "Owner" };
        admin.PasswordHash = H("123456"); owner.PasswordHash = H("123456");
        db.Users.AddRange(admin, owner);
        await db.SaveChangesAsync();

        var path = Path.Combine(contentRoot, "Data", "seed.json");
        var seed = JsonDocument.Parse(await File.ReadAllTextAsync(path)).RootElement;

        // trainers
        var trainerIndex = 0;
        foreach (var t in seed.GetProperty("trainers").EnumerateArray())
        {
            trainerIndex++;
            var u = new User { FullName = t.GetProperty("name").GetString()!, Email = trainerIndex == 1 ? "trainer@tammaren.app" : $"trainer{trainerIndex}@tammaren.app", Role = "Trainer" };
            u.PasswordHash = H("123456");
            db.Users.Add(u);
            await db.SaveChangesAsync();
            var tr = new Trainer
            {
                UserId = u.Id,
                Name = t.GetProperty("name").GetString()!,
                Title = t.GetProperty("title").GetString(),
                Specialty = t.GetProperty("specialty").GetString(),
                Bio = t.GetProperty("bio").GetString(),
                Years = t.GetProperty("years").GetInt32(),
                Rating = t.GetProperty("rating").GetDouble(),
                Price = t.GetProperty("price").GetDouble(),
                Image = t.GetProperty("image").GetString(),
                AvailabilityJson = t.GetProperty("availability").GetRawText()
            };
            db.Trainers.Add(tr);
            await db.SaveChangesAsync();
            u.TrainerId = tr.Id;
            await db.SaveChangesAsync();
        }

        // member (demo)
        var mu = new User { FullName = "كريم محمد", Email = "member@tammaren.app", Phone = "01068642659", Role = "Member" };
        mu.PasswordHash = H("123456");
        db.Users.Add(mu);
        await db.SaveChangesAsync();
        var trainer1 = await db.Trainers.OrderBy(t => t.Id).FirstAsync();
        var member = new Member
        {
            UserId = mu.Id, Age = 24, HeightCm = 176, WeightKg = 82, Goal = "fatloss", Level = "beginner",
            DaysPerWeek = 4, TrainerId = trainer1.Id, ConditionsCsv = "bp"
        };
        db.Members.Add(member);
        await db.SaveChangesAsync();
        mu.MemberId = member.Id;
        db.Measurements.AddRange(
            new Measurement { MemberId = member.Id, MeasuredAt = DateTime.UtcNow.AddDays(-56), WeightKg = 88, WaistCm = 98, ChestCm = 104, ArmCm = 34 },
            new Measurement { MemberId = member.Id, MeasuredAt = DateTime.UtcNow.AddDays(-28), WeightKg = 85, WaistCm = 95, ChestCm = 103, ArmCm = 34.5 },
            new Measurement { MemberId = member.Id, MeasuredAt = DateTime.UtcNow, WeightKg = 82, WaistCm = 92, ChestCm = 103, ArmCm = 35 });
        await db.SaveChangesAsync();

        // extra demo members
        var names = new[] { "أحمد فتحي", "محمود سيد", "مصطفى علي", "حسن إبراهيم", "عمر خالد", "طارق ياسر", "زياد منير", "سيف عادل" };
        var trainers = await db.Trainers.OrderBy(t => t.Id).ToListAsync();
        for (var i = 0; i < names.Length; i++)
        {
            var u = new User { FullName = names[i], Email = $"m{i + 2}@tammaren.app", Phone = "011100000" + i, Role = "Member" };
            u.PasswordHash = H("123456");
            db.Users.Add(u);
            await db.SaveChangesAsync();
            var m = new Member
            {
                UserId = u.Id, Age = 22 + (i % 9), HeightCm = 168 + (i % 12), WeightKg = 68 + i * 3,
                Goal = new[] { "fatloss", "muscle", "fitness", "strength" }[i % 4],
                Level = new[] { "beginner", "intermediate", "advanced" }[i % 3],
                ConditionsCsv = i % 3 == 0 ? "none" : i % 3 == 1 ? "bp" : "diabetes",
                DaysPerWeek = 3 + (i % 3), TrainerId = trainers[i % trainers.Count].Id
            };
            db.Members.Add(m);
            await db.SaveChangesAsync();
            u.MemberId = m.Id;
            db.Subscriptions.Add(new Subscription
            {
                MemberId = m.Id,
                Plan = new[] { "monthly", "quarterly", "yearly" }[i % 3],
                Price = new double[] { 600, 1600, 5500 }[i % 3],
                Start = DateTime.UtcNow.AddDays(-40), End = DateTime.UtcNow.AddDays(30 + i), Status = "active"
            });
            db.Payments.Add(new Payment { MemberId = m.Id, Amount = 600 + i * 50, Method = "cash", Kind = "subscription", InvoiceNo = "INV-" + (1000 + i), PaidAt = DateTime.UtcNow.AddDays(-20 + i) });
        }
        db.Subscriptions.Add(new Subscription { MemberId = member.Id, Plan = "monthly", Price = 600, Start = DateTime.UtcNow.AddDays(-20), End = DateTime.UtcNow.AddDays(10), Status = "active" });
        for (var d = 0; d < 30; d++)
            foreach (var m in await db.Members.ToListAsync())
                if ((d + m.Id) % 3 == 0) db.Attendance.Add(new Attendance { MemberId = m.Id, Date = DateTime.UtcNow.AddDays(-d), CheckIn = "18:20" });

        // exercises, services, knowledge
        foreach (var e in seed.GetProperty("exercises").EnumerateArray())
        {
            db.Exercises.Add(new Exercise
            {
                Key = e.GetProperty("id").GetString()!,
                NameAr = e.GetProperty("nameAr").GetString()!,
                NameEn = e.GetProperty("nameEn").GetString(),
                Category = e.GetProperty("category").GetString()!,
                Muscle = e.GetProperty("muscle").GetString()!,
                Equipment = e.GetProperty("equipment").GetString(),
                Level = e.GetProperty("level").GetString()!,
                VideoPath = e.GetProperty("video").GetString()!,
                PosterPath = e.GetProperty("poster").GetString(),
                DefaultSets = e.GetProperty("sets").GetInt32(),
                DefaultReps = e.GetProperty("reps").GetString()!,
                DefaultRestSec = e.GetProperty("rest").GetInt32(),
                StepsJson = e.GetProperty("steps").GetRawText(),
                MistakesJson = e.GetProperty("mistakes").GetRawText(),
                SafetyNote = e.GetProperty("note").GetString(),
                Credit = e.GetProperty("credit").GetString()
            });
        }
        foreach (var s in seed.GetProperty("services").EnumerateArray())
            db.Services.Add(new Service
            {
                Key = s.GetProperty("id").GetString()!,
                NameAr = s.GetProperty("name").GetString()!,
                Price = s.GetProperty("price").GetDouble(),
                Minutes = s.GetProperty("minutes").GetInt32(),
                Desc = s.GetProperty("desc").GetString()
            });
        foreach (var k in seed.GetProperty("knowledge").EnumerateArray())
            db.Knowledge.Add(new KnowledgeEntry
            {
                Topic = k.GetProperty("topic").GetString()!,
                Keywords = k.GetProperty("keywords").GetString()!,
                Answer = k.GetProperty("answer").GetString()!
            });

        db.Bookings.Add(new Booking { MemberId = member.Id, TrainerId = trainer1.Id, Service = "training", Date = DateTime.UtcNow.AddDays(2), Time = "18:00", Status = "confirmed", Code = "SG-4821", Price = 250 });
        db.TrainerNotes.Add(new TrainerNote { MemberId = member.Id, TrainerId = trainer1.Id, Body = "الأسبوع الأول كويس. زوّدنا الليج برس 5 كجم وخفضنا الراحة لـ90 ثانية." });
        db.Notifications.Add(new Notification { UserId = mu.Id, Title = "تجديد الاشتراك", Body = "اشتراكك الشهري بيخلص بعد 10 أيام." });

        await db.SaveChangesAsync();
    }
}
