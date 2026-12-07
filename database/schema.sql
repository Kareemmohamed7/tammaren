/* =====================================================================
   Tammaren (تمرّن) — Smart Gym Management System
   SQL Server schema (T-SQL). Run this file first, then seed.sql.
   ===================================================================== */

IF DB_ID('TammarenGym') IS NULL
  CREATE DATABASE TammarenGym;
GO
USE TammarenGym;
GO

/* ---------- Roles & users ---------- */
CREATE TABLE Roles (
  RoleId       INT IDENTITY PRIMARY KEY,
  Code         NVARCHAR(20)  NOT NULL UNIQUE,   -- Member | Trainer | Owner | Admin
  NameAr       NVARCHAR(50)  NOT NULL
);

CREATE TABLE Users (
  UserId        INT IDENTITY PRIMARY KEY,
  FullName      NVARCHAR(120) NOT NULL,
  Email         NVARCHAR(160) NOT NULL UNIQUE,
  Phone         NVARCHAR(30)  NULL,
  PasswordHash  NVARCHAR(255) NOT NULL,
  RoleId        INT NOT NULL REFERENCES Roles(RoleId),
  IsActive      BIT NOT NULL DEFAULT 1,
  CreatedAt     DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

/* ---------- Gym & membership ---------- */
CREATE TABLE Gyms (
  GymId     INT IDENTITY PRIMARY KEY,
  Name      NVARCHAR(120) NOT NULL,
  City      NVARCHAR(80)  NULL,
  Phone     NVARCHAR(30)  NULL
);

CREATE TABLE Members (
  MemberId       INT IDENTITY PRIMARY KEY,
  UserId         INT NOT NULL UNIQUE REFERENCES Users(UserId),
  GymId          INT NULL REFERENCES Gyms(GymId),
  BirthDate      DATE NULL,
  Gender         NVARCHAR(10) NOT NULL DEFAULT 'Male',  -- النظام مخصص لعضوية الرجال في هذه النسخة
  HeightCm       DECIMAL(5,1) NULL,
  WeightKg       DECIMAL(5,1) NULL,
  Goal           NVARCHAR(20) NULL,      -- fatloss | muscle | strength | fitness
  FitnessLevel   NVARCHAR(20) NULL,      -- beginner | intermediate | advanced
  DaysPerWeek    TINYINT NULL,
  TrainerId      INT NULL,               -- FK added after Trainers
  JoinedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Trainers (
  TrainerId      INT IDENTITY PRIMARY KEY,
  UserId         INT NOT NULL UNIQUE REFERENCES Users(UserId),
  GymId          INT NULL REFERENCES Gyms(GymId),
  Specialty      NVARCHAR(80) NULL,
  Bio            NVARCHAR(600) NULL,
  YearsExperience TINYINT NULL,
  SessionPrice   DECIMAL(10,2) NOT NULL DEFAULT 0,
  Rating         DECIMAL(3,1) NULL
);
ALTER TABLE Members ADD CONSTRAINT FK_Members_Trainer
  FOREIGN KEY (TrainerId) REFERENCES Trainers(TrainerId);

CREATE TABLE Conditions (
  ConditionId INT IDENTITY PRIMARY KEY,
  Code        NVARCHAR(20) NOT NULL UNIQUE,   -- bp | diabetes | back | knee
  NameAr      NVARCHAR(60) NOT NULL
);

CREATE TABLE MemberConditions (
  MemberId    INT NOT NULL REFERENCES Members(MemberId) ON DELETE CASCADE,
  ConditionId INT NOT NULL REFERENCES Conditions(ConditionId),
  Note        NVARCHAR(300) NULL,
  PRIMARY KEY (MemberId, ConditionId)
);

CREATE TABLE Measurements (
  MeasurementId INT IDENTITY PRIMARY KEY,
  MemberId      INT NOT NULL REFERENCES Members(MemberId) ON DELETE CASCADE,
  MeasuredAt    DATE NOT NULL,
  WeightKg      DECIMAL(5,1) NOT NULL,
  WaistCm       DECIMAL(5,1) NULL,
  ChestCm       DECIMAL(5,1) NULL,
  ArmCm         DECIMAL(5,1) NULL,
  CONSTRAINT UQ_Measure UNIQUE (MemberId, MeasuredAt)
);

/* ---------- Subscriptions & payments ---------- */
CREATE TABLE SubscriptionPlans (
  PlanId     INT IDENTITY PRIMARY KEY,
  Code       NVARCHAR(20) NOT NULL UNIQUE,   -- monthly | quarterly | yearly
  NameAr     NVARCHAR(50) NOT NULL,
  Months     TINYINT NOT NULL,
  Price      DECIMAL(10,2) NOT NULL
);

CREATE TABLE Subscriptions (
  SubscriptionId INT IDENTITY PRIMARY KEY,
  MemberId       INT NOT NULL REFERENCES Members(MemberId),
  PlanId         INT NOT NULL REFERENCES SubscriptionPlans(PlanId),
  StartDate      DATE NOT NULL,
  EndDate        DATE NOT NULL,
  Status         NVARCHAR(20) NOT NULL DEFAULT 'active',  -- active | expired | cancelled
  CreatedAt      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT CK_Sub_Dates CHECK (EndDate > StartDate)
);

CREATE TABLE Payments (
  PaymentId   INT IDENTITY PRIMARY KEY,
  MemberId    INT NOT NULL REFERENCES Members(MemberId),
  SubscriptionId INT NULL REFERENCES Subscriptions(SubscriptionId),
  Amount      DECIMAL(10,2) NOT NULL CHECK (Amount >= 0),
  Method      NVARCHAR(20) NOT NULL,     -- cash | visa | wallet
  Kind        NVARCHAR(20) NOT NULL,     -- subscription | session | service
  PaidAt      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  InvoiceNo   NVARCHAR(30) NOT NULL UNIQUE
);

/* ---------- Exercises, plans, workouts ---------- */
CREATE TABLE ExerciseCategories (
  CategoryId INT IDENTITY PRIMARY KEY,
  Code       NVARCHAR(20) NOT NULL UNIQUE,   -- machines | free | calisthenics | cardio | sports | mobility
  NameAr     NVARCHAR(50) NOT NULL
);

CREATE TABLE MuscleGroups (
  MuscleId INT IDENTITY PRIMARY KEY,
  Code     NVARCHAR(20) NOT NULL UNIQUE,     -- chest | back | legs | shoulders | arms | core | full
  NameAr   NVARCHAR(40) NOT NULL
);

CREATE TABLE Exercises (
  ExerciseId   INT IDENTITY PRIMARY KEY,
  NameAr       NVARCHAR(120) NOT NULL,
  NameEn       NVARCHAR(120) NULL,
  CategoryId   INT NOT NULL REFERENCES ExerciseCategories(CategoryId),
  MuscleId     INT NOT NULL REFERENCES MuscleGroups(MuscleId),
  Equipment    NVARCHAR(80) NULL,
  Level        NVARCHAR(20) NOT NULL,
  VideoPath    NVARCHAR(200) NOT NULL,   -- media/<file>.mp4 محفوظ مع التطبيق
  PosterPath   NVARCHAR(200) NULL,
  DefaultSets  TINYINT NULL,
  DefaultReps  NVARCHAR(20) NULL,
  DefaultRestSec SMALLINT NULL,
  Steps        NVARCHAR(MAX) NULL,       -- JSON array
  Mistakes     NVARCHAR(MAX) NULL,       -- JSON array
  SafetyNote   NVARCHAR(400) NULL,
  Credit       NVARCHAR(200) NULL
);

CREATE TABLE TrainingPlans (
  PlanId     INT IDENTITY PRIMARY KEY,
  MemberId   INT NOT NULL REFERENCES Members(MemberId) ON DELETE CASCADE,
  CreatedBy  INT NULL REFERENCES Users(UserId),
  Goal       NVARCHAR(20) NOT NULL,
  DaysPerWeek TINYINT NOT NULL,
  DailyCalories INT NULL,
  ProteinGrams  INT NULL,
  Notes      NVARCHAR(MAX) NULL,
  IsActive   BIT NOT NULL DEFAULT 1,
  CreatedAt  DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE PlanDays (
  PlanDayId INT IDENTITY PRIMARY KEY,
  PlanId    INT NOT NULL REFERENCES TrainingPlans(PlanId) ON DELETE CASCADE,
  DayIndex  TINYINT NOT NULL,
  Title     NVARCHAR(80) NOT NULL,
  CONSTRAINT UQ_PlanDay UNIQUE (PlanId, DayIndex)
);

CREATE TABLE PlanExercises (
  PlanDayId  INT NOT NULL REFERENCES PlanDays(PlanDayId) ON DELETE CASCADE,
  ExerciseId INT NOT NULL REFERENCES Exercises(ExerciseId),
  Sets       TINYINT NOT NULL,
  Reps       NVARCHAR(20) NOT NULL,
  RestSec    SMALLINT NOT NULL,
  SortOrder  TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (PlanDayId, ExerciseId)
);

CREATE TABLE WorkoutSessions (
  SessionId  INT IDENTITY PRIMARY KEY,
  MemberId   INT NOT NULL REFERENCES Members(MemberId) ON DELETE CASCADE,
  PlanDayId  INT NULL REFERENCES PlanDays(PlanDayId),
  StartedAt  DATETIME2 NOT NULL,
  DurationMin SMALLINT NULL,
  Note       NVARCHAR(500) NULL
);

CREATE TABLE WorkoutSets (
  SetId      INT IDENTITY PRIMARY KEY,
  SessionId  INT NOT NULL REFERENCES WorkoutSessions(SessionId) ON DELETE CASCADE,
  ExerciseId INT NOT NULL REFERENCES Exercises(ExerciseId),
  SetNumber  TINYINT NOT NULL,
  Reps       TINYINT NOT NULL,
  WeightKg   DECIMAL(6,2) NULL,
  RestSec    SMALLINT NULL
);

/* ---------- Booking, services, attendance ---------- */
CREATE TABLE Services (
  ServiceId INT IDENTITY PRIMARY KEY,
  Code      NVARCHAR(20) NOT NULL UNIQUE,   -- training | spa | massage | hijama
  NameAr    NVARCHAR(60) NOT NULL,
  Price     DECIMAL(10,2) NOT NULL,
  Minutes   SMALLINT NOT NULL
);

CREATE TABLE Bookings (
  BookingId  INT IDENTITY PRIMARY KEY,
  MemberId   INT NOT NULL REFERENCES Members(MemberId),
  TrainerId  INT NULL REFERENCES Trainers(TrainerId),
  ServiceId  INT NOT NULL REFERENCES Services(ServiceId),
  BookingDate DATE NOT NULL,
  SlotTime   TIME NOT NULL,
  Status     NVARCHAR(20) NOT NULL DEFAULT 'confirmed',  -- pending | confirmed | cancelled
  Code       NVARCHAR(20) NOT NULL UNIQUE,
  CreatedAt  DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT UQ_TrainerSlot UNIQUE (TrainerId, BookingDate, SlotTime)
);

CREATE TABLE TrainerAvailability (
  AvailabilityId INT IDENTITY PRIMARY KEY,
  TrainerId  INT NOT NULL REFERENCES Trainers(TrainerId) ON DELETE CASCADE,
  DayOfWeek  TINYINT NOT NULL,   -- 0 = الأحد
  SlotTime   TIME NOT NULL,
  CONSTRAINT UQ_Avail UNIQUE (TrainerId, DayOfWeek, SlotTime)
);

CREATE TABLE Attendance (
  AttendanceId INT IDENTITY PRIMARY KEY,
  MemberId     INT NOT NULL REFERENCES Members(MemberId) ON DELETE CASCADE,
  AttDate      DATE NOT NULL,
  CheckIn      TIME NOT NULL,
  CheckOut     TIME NULL
);

/* ---------- Trainer notes & notifications ---------- */
CREATE TABLE TrainerNotes (
  NoteId    INT IDENTITY PRIMARY KEY,
  TrainerId INT NOT NULL REFERENCES Trainers(TrainerId),
  MemberId  INT NOT NULL REFERENCES Members(MemberId) ON DELETE CASCADE,
  Kind      NVARCHAR(20) NOT NULL DEFAULT 'weekly-review',
  Body      NVARCHAR(1000) NOT NULL,
  CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Notifications (
  NotificationId INT IDENTITY PRIMARY KEY,
  UserId    INT NOT NULL REFERENCES Users(UserId) ON DELETE CASCADE,
  Title     NVARCHAR(120) NOT NULL,
  Body      NVARCHAR(400) NULL,
  IsRead    BIT NOT NULL DEFAULT 0,
  CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

/* ---------- Assistant knowledge base ---------- */
CREATE TABLE KnowledgeEntries (
  EntryId   INT IDENTITY PRIMARY KEY,
  TopicCode NVARCHAR(40) NOT NULL,
  Keywords  NVARCHAR(400) NOT NULL,
  Answer    NVARCHAR(MAX) NOT NULL,
  IsMedical BIT NOT NULL DEFAULT 0
);

/* ---------- Audit log (permissions evidence) ---------- */
CREATE TABLE AuditLog (
  AuditId   BIGINT IDENTITY PRIMARY KEY,
  UserId    INT NULL REFERENCES Users(UserId),
  Action    NVARCHAR(60) NOT NULL,
  Entity    NVARCHAR(60) NOT NULL,
  EntityId  NVARCHAR(40) NULL,
  At        DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

/* ---------- Indexes for the report queries ---------- */
CREATE INDEX IX_Payments_PaidAt ON Payments(PaidAt);
CREATE INDEX IX_Payments_Kind   ON Payments(Kind);
CREATE INDEX IX_Subscriptions_Status ON Subscriptions(Status);
CREATE INDEX IX_Attendance_Date ON Attendance(AttDate);
CREATE INDEX IX_Bookings_Date ON Bookings(BookingDate, SlotTime);
GO

/* ---------- Reporting views (used by /api/reports/*) ---------- */
CREATE VIEW vw_MonthlyRevenue AS
SELECT FORMAT(P.PaidAt, 'yyyy-MM') AS Month,
       SUM(P.Amount)              AS Revenue,
       COUNT(*)                   AS Payments
FROM Payments P
GROUP BY FORMAT(P.PaidAt, 'yyyy-MM');
GO

CREATE VIEW vw_RevenueByKind AS
SELECT P.Kind, SUM(P.Amount) AS Revenue
FROM Payments P
GROUP BY P.Kind;
GO

CREATE VIEW vw_AttendanceDaily AS
SELECT A.AttDate, COUNT(*) AS Visits
FROM Attendance A
GROUP BY A.AttDate;
GO

CREATE VIEW vw_ActiveSubscriptions AS
SELECT S.SubscriptionId, M.MemberId, U.FullName, SP.Code AS PlanCode, S.StartDate, S.EndDate
FROM Subscriptions S
JOIN Members M ON M.MemberId = S.MemberId
JOIN Users U   ON U.UserId   = M.UserId
JOIN SubscriptionPlans SP ON SP.PlanId = S.PlanId
WHERE S.Status = 'active' AND S.EndDate >= CAST(GETDATE() AS DATE);
GO
