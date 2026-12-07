# Tammaren (تمرّن) — API Specification

كل المسارات تحت `/api`. المصادقة بـ JWT في هيدر `Authorization: Bearer <token>`.
الواجهة بتستخدم نفس العقد ده في وضع `mock` ووضع `http` (ملف `config.js`)، فالسلوك متطابق.

## 1. Auth
| Method | Path | Roles | Body | Response |
|---|---|---|---|---|
| POST | /api/auth/login | public | `{email, password}` | `{token, user:{userId,name,email,role,memberId,trainerId}}` |
| GET | /api/auth/me | any | — | `{user}` |
| POST | /api/auth/logout | any | — | `204` |
| GET | /api/auth/demo-accounts | public | — | `[{role,email,label}]` |

## 2. Member profile
| Method | Path | Roles | Body | Response |
|---|---|---|---|---|
| GET | /api/me/profile | Member | — | `MemberProfile` (بيانات + اشتراك + مدرب + قياسات) |
| PUT | /api/me/profile | Member | `{name,age,height,weight,goal,level,daysPerWeek,conditions[],phone}` | `MemberProfile` |
| POST | /api/me/measurements | Member | `{weight,waist,chest,arm}` | `MemberProfile` |
| GET | /api/me/notifications | Member | — | `[Notification]` |

## 3. Plans & workouts
| Method | Path | Roles | Body | Response |
|---|---|---|---|---|
| GET | /api/me/plan | Member | — | `Plan` أو `null` |
| POST | /api/me/plan/generate | Member | — | `Plan` |
| POST | /api/workouts | Member | `{dayTitle,durationMin,exercises:[{exerciseId,sets:[{reps,weight}]}],note}` | `WorkoutSession` |
| GET | /api/workouts | Member, Trainer, Owner, Admin | — | `[WorkoutSession]` |
| POST | /api/reviews | Trainer, Admin | `{memberId,text}` | `TrainerNote` |
| GET | /api/reviews | any | — | `[TrainerNote]` |

## 4. Catalog
| Method | Path | Roles | Response |
|---|---|---|---|
| GET | /api/exercises | any | `[Exercise]` |
| GET | /api/exercises/{id} | any | `Exercise` |
| GET | /api/trainers | any | `[Trainer]` |
| GET | /api/trainers/{id} | any | `Trainer` |
| GET | /api/services | any | `[Service]` |

## 5. Bookings
| Method | Path | Roles | Body | Response |
|---|---|---|---|---|
| GET | /api/bookings | Member, Trainer, Owner, Admin | — | `[Booking]` (العضو يشوف حجوزاته، المدرب حجوزاته) |
| POST | /api/bookings | Member | `{service,trainerId,date,time}` | `Booking` |
| POST | /api/bookings/{id}/cancel | Member, Owner, Admin | — | `Booking` |

## 6. Trainer
| Method | Path | Roles | Response |
|---|---|---|---|
| GET | /api/trainer/members | Trainer | `[MemberSummary]` (أعضاؤه فقط) |

## 7. Admin & Owner
| Method | Path | Roles | Response |
|---|---|---|---|
| GET | /api/admin/dashboard | Admin, Owner, Trainer | `Dashboard` (أعضاء، إيراد الشهر، حضور، حجوزات، إيراد شهري، حسب النوع، اشتراكات) |
| GET | /api/members | Admin, Owner, Trainer | `[MemberSummary]` |
| GET | /api/admin/trainers | Admin, Owner | `[Trainer]` |
| GET | /api/subscriptions | Admin, Owner | `[Subscription]` |
| POST | /api/subscriptions | Admin, Owner | `{memberId,plan}` → `Subscription` (تجديد + تسجيل دفعة) |
| GET | /api/payments | Admin, Owner | `[Payment]` |
| GET | /api/attendance | Admin, Owner, Trainer | `[Attendance]` |
| POST | /api/attendance | Admin, Owner, Trainer | `{memberId}` → `Attendance` |

## 8. Assistant
| Method | Path | Roles | Body | Response |
|---|---|---|---|---|
| POST | /api/assistant/ask | any | `{question, context:{profile,plan}}` | `{text, source}` |

المحرك الافتراضي معرفي (قاعدة معرفة مكتوبة + بيانات المستخدم) وبيشتغل بدون مفتاح API.
العقد ثابت، فأي محرك تاني (LLM) يركب مكانه من غير تغيير الشاشة.

## 9. Error format
```json
{ "message": "الميعاد ده محجوز، اختار وقت تاني", "code": "SLOT_TAKEN" }
```
الأكواد: `UNAUTHENTICATED` (401)، `FORBIDDEN` (403)، `NOT_FOUND` (404)، `VALIDATION` (400)، `SLOT_TAKEN` (409).
