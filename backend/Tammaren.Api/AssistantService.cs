using Microsoft.EntityFrameworkCore;

namespace Tammaren.Api;

public class AssistantService
{
    private readonly AppDb _db;
    public AssistantService(AppDb db) => _db = db;

    public async Task<object> AskAsync(string question, Member? member, TrainingPlan? plan)
    {
        var q = (question ?? "").Replace("أ", "ا").Replace("إ", "ا").Replace("آ", "ا").Replace("ى", "ي").Replace("ة", "ه").Trim();
        if (q.Length == 0) return new { text = "اكتب سؤالك وأنا أجاوب من بياناتك وخطتك.", source = "assistant" };

        if (q.Contains("خطت") || q.Contains("برنامج"))
        {
            if (plan == null) return new { text = "لسه مفيش خطة متولدة. ولّد الخطة من صفحة «خطتي التدريبية» وأنا أشرحها.", source = "plan" };
            var text = $"خطتك الحالية: {plan.GoalName} — {plan.DaysPerWeek} أيام في الأسبوع، سعرات يومية حوالي {plan.DailyCalories} وبروتين {plan.ProteinGrams} جرام.";
            return new { text, source = "plan" };
        }

        var entries = await _db.Knowledge.ToListAsync();
        foreach (var e in entries)
        {
            foreach (var kw in e.Keywords.Split('|'))
            {
                var k = kw.Replace("أ", "ا").Replace("إ", "ا").Replace("آ", "ا").Replace("ى", "ي").Replace("ة", "ه");
                if (k.Length > 1 && q.Contains(k)) return new { text = e.Answer, source = "kb:" + e.Topic };
            }
        }

        if (member != null && (q.Contains("وزن") || q.Contains("طول")))
        {
            var bmi = PlanService.Bmi(member.WeightKg ?? 0, member.HeightCm ?? 0);
            return new { text = $"وزنك {member.WeightKg} كجم وطولك {member.HeightCm} سم، ومؤشر كتلة الجسم {bmi}. التقدير عام ومش تشخيص طبي.", source = "profile" };
        }

        return new
        {
            text = "مش لاقي إجابة مباشرة للسؤال ده. جرّب تسأل عن: التمرين المناسب لحالتك، البروتين، الراحة بين المجموعات، التخسيس أو التضخيم. ولو السؤال طبي، لازم ترجع لطبيبك — أنا مساعد رياضي مش بديل عن المختص.",
            source = "fallback"
        };
    }
}
