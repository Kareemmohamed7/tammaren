# Tammaren · تمرّن — Gym Management System

Arabic RTL gym management system with four roles (member, coach, gym owner, system admin): a React front end, an ASP.NET Core 8 Web API with EF Core and JWT roles, and a 27-table SQL Server schema with views and an ERD.

![Tammaren · تمرّن — Gym Management System preview](docs/preview.png)

**Live:** https://tammaren.vercel.app

## What it does

- Role dashboards for member, coach, gym owner and system admin
- Exercise library, workout plans and progress
- Knowledge assistant and reports
- Business-logic tests with `node --test`

## Layout

| Folder | What is in it |
| --- | --- |
| `frontend/` | React UI (four role areas, exercise library, reports) and a prebuilt `dist/` |
| `backend/Tammaren.Api/` | ASP.NET Core 8 Web API, EF Core, JWT auth |
| `database/` | `schema.sql` (27 tables, indexes, 5 views), `erd.mmd`, `ERD.svg` |
| `docs/` | API spec, permission matrix, reports |
| `tests/` | Business-logic tests |

## Stack

`React` · `esbuild` · `ASP.NET Core 8` · `Entity Framework Core` · `SQL Server / SQLite` · `JWT`

## Run locally

```bash
cd frontend && npm install && node build.mjs   # then open dist/index.html
```

## بالعربي

- نظام إدارة صالات رياضية بأربع أدوار، واجهة React + API بـ ASP.NET Core 8 وEF Core، وقاعدة بيانات SQL Server بـ27 جدول.
- اللينك الحي للواجهة بس؛ الـAPI بيشتغل محليًا.

## Notes

The live link is the front end only. The API runs locally; see `docs/RUN-LOCAL-AR.md`.
