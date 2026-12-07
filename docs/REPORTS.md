# Tammaren (تمرّن) — التقارير

| التقرير | المصدر | المخرجات | الاستعلام |
|---|---|---|---|
| الإيراد الشهري | Payments | مجموع المدفوعات لكل شهر | `SELECT FORMAT(PaidAt,'yyyy-MM') M, SUM(Amount) FROM Payments GROUP BY FORMAT(PaidAt,'yyyy-MM')` |
| الإيراد حسب النوع | Payments | اشتراكات / جلسات / خدمات | `vw_RevenueByKind` |
| صافي تقديري | Payments | الإيراد × 62% بعد المصاريف التشغيلية (نسبة قابلة للتعديل) | حساب في طبقة التقارير |
| الحضور اليومي | Attendance | عدد الزيارات لكل يوم | `vw_AttendanceDaily` |
| معدل الحضور | Attendance + Members | (زيارات 30 يوم ÷ (عدد الأعضاء × 30)) × 100 | حساب في طبقة التقارير |
| الاشتراكات النشطة | Subscriptions | حسب النوع + التواريخ | `vw_ActiveSubscriptions` |
| اشتراكات قرب الانتهاء | Subscriptions | اللي باقي لها ≤ 7 أيام | `WHERE EndDate BETWEEN GETDATE() AND DATEADD(day,7,GETDATE())` |
| أداء المدربين | Bookings + TrainerNotes | عدد الجلسات والمراجعات لكل مدرب | `GROUP BY TrainerId` |

كل التقارير بتظهر في شاشة «التقارير» للـ Owner والـ Admin، وبتتطبع من نفس الشاشة (Print → PDF).
