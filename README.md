# AI Innovation Tracking and Automated Follow-up Management System

## 1. Project Overview

The AI Innovation Tracking and Automated Follow-up Management System is designed to help organizations manage employee innovation ideas through a centralized platform.

The system allows employees to submit innovative ideas, managers to review and approve submissions, and assigned employees to track implementation progress.

It also aims to automate follow-up reminders, monitor deadlines, escalate overdue tasks, and provide management reports.

## 2. Project Objectives

The main objectives are:

- Provide a centralized platform for innovation submissions.
- Simplify innovation review and approval.
- Assign approved ideas to employees or teams.
- Track implementation progress.
- Monitor target completion dates.
- Automate follow-up reminders.
- Escalate overdue tasks.
- Generate management reports.

## 3. Technology Stack

The proposed production technology stack is:

| Component | Technology |
|---|---|
| Frontend | React JS |
| UI Framework | Bootstrap |
| Backend | Python FastAPI |
| Database | Microsoft SQL Server |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Authorization | RBAC |
| Background Processing | Celery |
| Message Queue | Redis |
| WhatsApp Notifications | WhatsApp Business Cloud API |
| Email Notifications | SMTP / Email Service |
| Voice Notifications | Voice Telephony API |
| AI Integration | Claude API / OpenAI API |
| Version Control | Git and GitHub |
| Containerization | Docker |

## 4. Implemented Full-Stack Application & Quick Start

This submission includes both **Phase 1 Documentation (`docs/`, `diagrams/`)** and the **Working Full-Stack Application (`src/`, `backend/`)**:

- **Frontend:** React 18 + TypeScript + Vite + Bootstrap 5 (`src/`) with Chart.js dashboards, role-based portals, modals, and automatic offline `localStorage` fallback.
- **Backend:** Python FastAPI (`backend/app/main.py`) with JWT Bearer authentication, PBKDF2-SHA256 password hashing, RBAC route guards, SQLAlchemy ORM relational database (SQLite default for zero-setup local run; configurable `DATABASE_URL` for Microsoft SQL Server), `APScheduler` Day 1–16 reminder/escalation engine with `idempotency_key` duplicate prevention, and `Audit_Logs`.

### Running Locally

1. **Start Backend (FastAPI):**
   ```bash
   cd backend
   python -m venv .venv
   .venv/Scripts/activate   # Windows (or source .venv/bin/activate on Linux/macOS)
   pip install -r requirements.txt
   uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
   Swagger API docs: `http://127.0.0.1:8000/docs` | Run backend tests: `pytest -v`

2. **Start Frontend (React + Vite):**
   ```bash
   npm ci
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
   Open `http://127.0.0.1:5173/login` (shared demo password: `Password123`).

## 5. Technology Towers

The system supports the following technology towers:

1. Application Development
2. Quality Assurance
3. DevOps
4. Data Engineering
5. Infrastructure Management
6. Cyber Security
7. AI & Automation

## 6. User Roles

The system defines six user roles:

| Role | Responsibility |
|---|---|
| Super Admin | Manages system configuration and users |
| Innovation Manager | Oversees innovation activities |
| Tower Lead | Reviews and manages tower-level innovations |
| Employee | Submits ideas and updates progress |
| Project Manager | Monitors assigned innovation projects |
| Management | Views reports and overall performance |

## 7. Main Features

### Innovation Management
- Submit innovation ideas.
- Review submitted ideas.
- Approve or reject submissions.
- Request modifications.
- Assign approved innovations.

### Progress Tracking
- Update implementation progress.
- Monitor task status.
- Track target completion dates.
- Record completion details.

### Automated Follow-up
- Schedule reminders.
- Maintain notification history.
- Prevent duplicate notifications.
- Stop reminders after completion.
- Escalate overdue tasks.

### Management Dashboard
- View innovation statistics.
- Monitor progress.
- Track overdue innovations.
- Review performance reports.

## 8. Follow-up Schedule

The proposed notification schedule is:

| Day | Notification | Channel |
|---|---|---|
| Day 1 | Assignment Confirmation | WhatsApp |
| Day 3 | Progress Reminder | WhatsApp |
| Day 5 | Follow-up Reminder | Email |
| Day 8 | Progress Update Request | WhatsApp |
| Day 10 | Formal Reminder | Email |
| Day 12 | Personal Follow-up | Phone Call |
| Day 14 | Final Reminder | WhatsApp + Email |
| Day 15 | Deadline Notification | Manager Alert |
| Day 16 | Overdue Escalation | Employee + Manager |

Actual WhatsApp, email, and voice notifications require external service integration and configuration.

## 9. Project Folder Structure

```text
AI-Innovation-Tracking-System/
│
├── README.md
├── docker-compose.yml
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
│
├── src/                        # React + TypeScript + Bootstrap 5 Frontend
│
├── backend/                    # Python FastAPI + SQLAlchemy + JWT + Scheduler
│   ├── app/
│   ├── tests/
│   ├── Dockerfile
│   ├── .env.example
│   └── requirements.txt
│
├── docs/
│   ├── 01_Requirements/
│   ├── 02_Architecture/
│   │   ├── high_level_design.md
│   │   ├── low_level_design.md
│   │   ├── security_architecture.md
│   │   ├── system_architecture.md
│   │   └── technology_stack.md
│   ├── 03_Database/
│   ├── 04_Workflows/
│   ├── 05_API/
│   ├── 06_UI_UX/
│   ├── 07_Testing/
│   └── 08_Deployment/
│
└── diagrams/
    ├── system_architecture.mmd
    ├── component_architecture.mmd
    ├── notification_architecture.mmd
    ├── database_er.mmd
    ├── er_diagram.mmd
    ├── use_case.mmd
    ├── activity_diagram.mmd
    ├── sequence_diagram.mmd
    ├── notification_sequence_diagram.mmd
    ├── notification_workflow.mmd
    ├── approval_workflow.mmd
    ├── assignment_workflow.mmd
    ├── escalation_workflow.mmd
    ├── innovation_submission_workflow.mmd
    └── deployment_diagram.mmd
```

## 10. Documentation

Detailed project documentation is available in the `docs/` directory.

It covers:

- Business and functional requirements
- Non-functional requirements
- User roles and permissions
- System architecture
- High-level and low-level design
- Technology stack
- Database design
- Database relationships and schema
- Innovation and approval workflows
- Notification and escalation workflows
- API specifications
- UI/UX design
- Testing plan and test cases
- Deployment architecture and guide

## 11. Current Project Status

The repository contains complete **Phase 1 Architecture & Design Documentation (`docs/`, `diagrams/`)** along with a **working React + FastAPI full-stack application (`src/`, `backend/`)**:

- Implemented & verified: JWT authentication, RBAC across all 6 roles, SQLAlchemy 13-table relational schema (SQLite by default; `DATABASE_URL` configurable for Microsoft SQL Server), submission/priority/approval/modification/assignment/progress/rework/completion workflows, Day 1–16 background scheduler with duplicate prevention, overdue escalations, audit logs, admin tower/channel/reminder configuration, and automated `pytest` + `tsc`/`eslint`/`vite build` checks.
- External service hooks: SMTP email delivery works when `SMTP_HOST` is configured in `backend/.env`; WhatsApp Business Cloud API, Voice Telephony API, and AI API keys default to safe logged simulation until provider credentials are supplied.

## 12. Future Enhancements

Potential future production integrations include:

- Switching `DATABASE_URL` to a live Microsoft SQL Server instance and running `docs/03_Database/database_schema.sql`.
- Configuring live WhatsApp Business Cloud API, SMTP, and Voice Telephony provider credentials in `backend/.env`.
- Enabling Celery + Redis distributed worker scaling and AI-assisted innovation summarization.
- Deploying containers via `docker-compose.yml` with production TLS/HTTPS.

## 13. Conclusion

The AI Innovation Tracking and Automated Follow-up Management System aims to improve how organizations collect, review, implement, and monitor innovation ideas.

By combining centralized innovation management with automated follow-ups and reporting, the proposed system provides a structured approach to managing innovation activities.
