using System.Text.Json;

namespace Tammaren.Api;

public record PlanResult(TrainingPlan Plan);

public class PlanService
{
    private static readonly Dictionary<string, (string Name, int Kcal)> Goals = new()
    {
        ["fatloss"] = ("تنشيف وحرق دهون", -400),
        ["muscle"] = ("تضخيم وبناء عضل", 250),
        ["strength"] = ("قوة", 100),
        ["fitness"] = ("لياقة عامة", 0)
    };

    private static readonly string[] DayNames = { "السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة" };

    private static readonly Dictionary<string, string[][]> Splits = new()
    {
        ["full"] = new[]
        {
            new[] { "barbell-squat", "bench-press", "lat-pulldown", "shoulder-press", "leg-raises", "farmer-walk" },
            new[] { "leg-press", "incline-press", "lat-pulldown", "db-shoulder-press", "push-up", "kb-swing" },
            new[] { "leg-extension", "pull-up", "push-up", "ez-curl", "boxing-bag" }
        },
        ["push"] = new[]
        {
            new[] { "bench-press", "incline-press", "db-shoulder-press", "push-up", "shoulder-press" },
            new[] { "lat-pulldown", "pull-up", "deadlift", "ez-curl" },
            new[] { "barbell-squat", "leg-press", "leg-extension", "leg-raises", "farmer-walk" },
            new[] { "boxing-bag", "burpee", "kb-swing", "kb-windmill" }
        },
        ["upper"] = new[]
        {
            new[] { "bench-press", "lat-pulldown", "db-shoulder-press", "deadlift", "ez-curl", "push-up" },
            new[] { "barbell-squat", "leg-press", "leg-extension", "leg-raises", "farmer-walk" },
            new[] { "push-up", "pull-up", "kb-swing", "sprawl" }
        }
    };

    public static double Bmi(double weight, double heightCm)
    {
        if (heightCm <= 0) return 0;
        var h = heightCm / 100.0;
        return Math.Round(weight / (h * h), 1);
    }

    public static int DailyCalories(Member m)
    {
        var w = m.WeightKg ?? 70; var h = m.HeightCm ?? 175; var a = m.Age ?? 25;
        var bmr = 10 * w + 6.25 * h - 5 * a + 5;
        var tdee = bmr * 1.45;
        var adj = Goals.TryGetValue(m.Goal ?? "fitness", out var g) ? g.Kcal : 0;
        return (int)(Math.Round((tdee + adj) / 50) * 50);
    }

    public static TrainingPlan Generate(Member m, List<Exercise> library)
    {
        var goal = Goals.ContainsKey(m.Goal ?? "") ? m.Goal! : "fitness";
        var goalCfg = Goals[goal];
        var days = Math.Clamp(m.DaysPerWeek ?? 3, 2, 6);
        var splitKey = days >= 4 ? (goal is "muscle" or "strength" ? "push" : "upper") : "full";
        var split = Splits[splitKey];
        var conds = (m.ConditionsCsv ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries);

        bool Allowed(Exercise e)
        {
            if (conds.Contains("knee") && (e.Key == "barbell-squat" || e.Key == "leg-extension" || e.Key == "burpee")) return false;
            if (conds.Contains("back") && e.Key == "deadlift") return false;
            if (conds.Contains("bp") && e.Level == "advanced") return false;
            if (m.Level == "beginner" && e.Level == "advanced") return false;
            return true;
        }

        var plan = new TrainingPlan
        {
            MemberId = m.Id,
            Goal = goal,
            GoalName = goalCfg.Name,
            DaysPerWeek = days,
            DailyCalories = DailyCalories(m),
            ProteinGrams = (int)Math.Round((m.WeightKg ?? 70) * 1.4),
            Bmi = Bmi(m.WeightKg ?? 0, m.HeightCm ?? 0),
            CreatedAt = DateTime.UtcNow
        };

        for (var i = 0; i < days; i++)
        {
            var tpl = split[i % split.Length];
            var picked = tpl.Select(k => library.FirstOrDefault(e => e.Key == k)).Where(e => e != null && Allowed(e)).ToList();
            if (picked.Count == 0) continue;
            var day = new PlanDay { DayIndex = i + 1, Title = i == 0 ? "كامل الجسم" : "تمرين " + (i + 1) };
            foreach (var e in picked)
            {
                day.Exercises.Add(new PlanExercise
                {
                    ExerciseId = e!.Id,
                    Sets = m.Level == "beginner" ? 3 : 4,
                    Reps = e.DefaultReps,
                    RestSec = e.DefaultRestSec
                });
            }
            plan.Days.Add(day);
        }

        var notes = new List<string>();
        if (conds.Contains("bp")) notes.Add("الخطة معدّلة لضغط الدم: أوزان معتدلة، راحة أطول، ومن غير حبس نفس. قيس ضغطك قبل وبعد التمرين.");
        if (conds.Contains("diabetes")) notes.Add("خُد وجبة خفيفة قبل التمرين، وخُد معاك حاجة سكرية سريعة، وامشي 10 دقايق بعد الأكل.");
        if (conds.Contains("back")) notes.Add("استبعدنا الرفعة الميتة. ركّز على تقوية عضلات وسط الجسم.");
        if (conds.Contains("knee")) notes.Add("استبعدنا السكوات بالبار وتمديد الرجل. البديل: ليج برس بمدى مريح.");
        if (m.Level == "beginner") notes.Add("أول أسبوعين وزن خفيف وتركيز على الحركة الصح.");
        notes.Add("التوصيات عامة وآمنة ومش بديل عن استشارة الطبيب أو المختص.");
        plan.NotesJson = JsonSerializer.Serialize(notes);
        return plan;
    }
}
