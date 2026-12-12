# Low-Level Design (LLD)
## AI Innovation Tracking & Automated Follow-up Management System

**Project Name:** AI ALIA – Enterprise AI Software Engineering Project  
**Document:** Low-Level Design  
**Version:** 1.1

---

## 1. Introduction

This document describes the internal design of the AI Innovation Tracking & Automated Follow-up Management System.

It explains the individual modules, their responsibilities, processing logic, database interactions, and communication between system components.

The system allows employees to submit innovation ideas, managers to review and assign them, and teams to track progress through automated reminders and escalation notifications.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React JS |
| UI Framework | Bootstrap |
| Backend | Python FastAPI |
| Database | Microsoft SQL Server |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Authorization | Role-Based Access Control (RBAC) |
| Background Processing | Celery |
| Message Queue | Redis |
| WhatsApp Notifications | WhatsApp Business Cloud API |
| Email Notifications | SMTP / Email Service |
| Voice Notifications | Voice Telephony API |
| AI Integration | Claude API / OpenAI API |
| Version Control | Git / GitHub |
| Deployment | Docker |

## 3. System Modules

The system consists of the following major modules:

1. Authentication and Authorization Module
2. User Management Module
3. Innovation Submission Module
4. Innovation Review and Approval Module
5. Innovation Assignment Module
6. Progress Tracking Module
7. Notification Management Module
8. Escalation Management Module
9. Dashboard and Reporting Module
10. Audit and Configuration Module
11. AI Assistance Module

## 4. Module Design

### 4.1 Authentication and Authorization Module

**Purpose:** Securely authenticate users and control access based on their roles.

**Responsibilities:**
- Validate user login credentials.
- Generate JWT access tokens.
- Verify tokens for protected API requests.
- Restrict access based on user roles.
- Handle logout and token expiration.

**Processing Flow:**
1. User enters email and password.
2. Frontend sends login details to the backend.
3. Backend validates credentials against `Employees` in SQL Server.
4. If valid and active, a JWT token is generated.
5. User is redirected to the appropriate dashboard.
6. Each protected request is checked for authentication and authorization.

### 4.2 User Management Module

**Purpose:** Manage users, roles, and technology tower assignments.

**Responsibilities:**
- Create and update user accounts.
- Assign roles to users.
- Assign users to technology towers.
- Activate or deactivate accounts.
- Manage user permissions.

**User Roles:**
- Super Admin
- Innovation Manager
- Tower Lead
- Employee
- Project Manager
- Management

### 4.3 Innovation Submission Module

**Purpose:** Allow employees to submit new innovation ideas.

**Input Fields:**
- Innovation Title
- Description
- Technology Tower
- Priority (`High`, `Medium`, `Low`)
- Problem Statement
- Proposed Solution
- Expected Benefits
- Supporting Documents

**Processing Flow:**
1. Employee opens the innovation submission form.
2. Employee enters the required details and priority.
3. Frontend validates the input.
4. Backend validates and stores the innovation in `Innovations`.
5. A unique innovation ID is generated.
6. Initial status is set to `Pending Review`.
7. The relevant Tower Lead is notified and an `Audit_Logs` entry is written.

### 4.4 Innovation Review and Approval Module

**Purpose:** Allow Tower Leads and authorized managers to review submitted innovations.

**Available Actions:**
- Approve
- Reject
- Request Modification

**Processing Flow:**
1. Tower Lead views pending innovations.
2. Tower Lead reviews the submitted details.
3. Tower Lead selects an action.
4. Backend updates the innovation status and records the decision in `Approval_History`.
5. Review comments and decision details are stored.
6. Employee receives a notification about the decision.

### 4.5 Innovation Assignment Module

**Purpose:** Assign approved innovations to employees or teams.

**Responsibilities:**
- Select an employee or team.
- Set a target completion date.
- Record assignment details in `Innovation_Assignments`.
- Prevent duplicate active assignments for the same innovation.
- Change assignment when authorized and manage `Deadline_Extension_Requests`.
- Trigger assignment confirmation.

**Processing Flow:**
1. Manager selects an approved innovation.
2. Manager assigns an employee or team.
3. Manager sets the target completion date.
4. Backend stores assignment details.
5. Innovation status changes to `Assigned` / `In Progress`.
6. Assignment confirmation notification is triggered.

### 4.6 Progress Tracking Module

**Purpose:** Track the progress of assigned innovations.

**Responsibilities:**
- Allow employees to submit progress updates.
- Store progress percentage (`0–100`) and comments in `Innovation_Updates`.
- Track milestones.
- Submit completed innovations for final review (`Pending Final Review`).
- Support authorized completion approval (`Completed`) or rework request.

**Processing Flow:**
1. Employee opens an assigned innovation.
2. Employee enters progress percentage and update details.
3. Backend validates the update.
4. Progress information is saved.
5. If submitted for completion, status becomes `Pending Final Review` until an authorized manager verifies and approves it.
6. Manager can view the latest progress.

### 4.7 Notification Management Module

**Purpose:** Send automated reminders and status notifications.

**Notification Channels:**
- WhatsApp
- Email
- Phone Call

**Notification Schedule (Default Configurable Rules):**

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

**Processing Flow:**
1. Assignment details and target date are stored.
2. Celery Beat schedules background notification checks against `Reminder_Rules`.
3. Redis acts as the message broker.
4. Celery workers process due notification tasks.
5. Before sending, workers verify completion, progress updates, deadline extensions, pending extension requests, assignment changes, and `idempotency_key` in `Notification_Logs`.
6. The appropriate notification service sends the message and records the result.

**Important Rules:**
- Avoid duplicate notifications via `idempotency_key`.
- Stop scheduled reminders after completion.
- Maintain notification history.
- Record failed notification attempts.
- Retry failed notifications according to configured retry rules.

### 4.8 Escalation Management Module

**Purpose:** Notify responsible managers when innovations become overdue.

**Processing Flow:**
1. System checks innovation deadlines.
2. If the target date is reached without completion, a manager alert is triggered.
3. If the innovation remains incomplete after the overdue period, escalation is triggered.
4. Employee and manager receive escalation notifications.
5. Escalation details are stored in `Escalation_Logs` for future reference.

### 4.9 Dashboard and Reporting Module

**Purpose:** Display innovation activities and performance information.

**Dashboard Information:**
- Total Innovations
- Pending Reviews
- Approved Innovations
- Rejected Innovations
- Assigned Innovations
- Completed Innovations
- Overdue Innovations
- Progress Statistics

**Reports:**
- Tower-wise Innovation Report
- Employee-wise Performance Report
- Innovation Status Report
- Completion Report
- Overdue Report
- Notification History Report

### 4.10 Audit and Configuration Module

**Purpose:** Provide administrator configuration and system-wide auditability.

**Responsibilities:**
- Manage `Towers`, `Reminder_Rules`, and channel settings.
- Record key actions in `Audit_Logs`.

### 4.11 AI Assistance Module

**Purpose:** Use AI services to support innovation-related activities.

**Possible Features:**
- Summarize submitted innovation ideas.
- Identify similar innovation submissions.
- Suggest improvements to innovation descriptions.
- Generate concise innovation summaries.
- Assist managers in reviewing innovation information.

**Processing Flow:**
1. Authorized user requests an AI-assisted operation.
2. Backend validates the request.
3. Relevant information is sent to the configured AI API.
4. AI service returns the generated response.
5. Backend processes and displays the response.

AI-generated suggestions are advisory and do not automatically replace manager approval decisions.

## 5. Database Interaction Design

The system uses Microsoft SQL Server for persistent data storage and SQLAlchemy for database operations.

**Main Database Tables (aligned with `database_schema.sql`):**

| Table | Purpose |
|---|---|
| `Roles` | Stores system roles |
| `Towers` | Stores technology tower details |
| `Employees` | Stores user account and profile information |
| `Innovations` | Stores innovation submissions and priority |
| `Innovation_Assignments` | Stores assignment information and target dates |
| `Innovation_Updates` | Stores progress update history |
| `Approval_History` | Stores initial review and final completion decisions |
| `Deadline_Extension_Requests` | Stores deadline extension requests and reviews |
| `Reminder_Rules` | Stores configurable reminder intervals and channels |
| `Notification_Logs` | Stores scheduled and attempted notification records |
| `Escalation_Logs` | Stores overdue escalation history |
| `Attachments` | Stores supporting document metadata and paths |
| `Audit_Logs` | Stores system activity and audit history |

## 6. API Design

The backend uses REST APIs developed with FastAPI under `/api/v1` (aligned with `api_endpoints.md`).

| Module | Example Endpoint | Method |
|---|---|---|
| Authentication | `/api/v1/auth/login` | POST |
| Users | `/api/v1/users` | GET |
| Create User | `/api/v1/users` | POST |
| Innovations | `/api/v1/innovations` | GET |
| Submit Innovation | `/api/v1/innovations` | POST |
| Approve Innovation | `/api/v1/approvals/{innovation_id}/approve` | POST |
| Assign Innovation | `/api/v1/assignments` | POST |
| Progress Update | `/api/v1/progress` | POST |
| Notifications | `/api/v1/notifications` | GET |
| Reminder Rules | `/api/v1/reminder-rules` | PUT |
| Audit Logs | `/api/v1/audit-logs` | GET |
| Reports | `/api/v1/reports/dashboard` | GET |

All protected endpoints require valid authentication and appropriate role permissions.

## 7. Error Handling

The system handles errors such as:
- Invalid login credentials.
- Unauthorized access.
- Missing required fields.
- Duplicate innovation assignments.
- Invalid assignment details.
- Database connection failures.
- Notification delivery failures.
- External AI API failures.

Errors are logged and appropriate messages are returned to the frontend.

## 8. Security Design

The system follows these security practices (detailed in `security_architecture.md`):
- Passwords are stored using secure hashing.
- JWT is used for authentication.
- RBAC controls access to system functions.
- API inputs are validated.
- Sensitive configuration values are stored in environment variables.
- Database access is handled through SQLAlchemy.
- External API credentials are protected.
- Important user actions are recorded in `Audit_Logs`.

## 9. Background Processing Design

Celery and Redis are used to process scheduled background tasks.

**Responsibilities:**
- Schedule automated reminders.
- Check approaching deadlines.
- Trigger overdue escalations.
- Process notification delivery.
- Retry temporary failures with the same `idempotency_key`.
- Maintain notification execution records.

Background processing prevents scheduled notification operations from slowing down normal user requests.

## 10. Deployment Design

The application is packaged using Docker.

The deployment environment contains:
1. React frontend application.
2. FastAPI backend application.
3. Microsoft SQL Server database.
4. Redis message broker.
5. Celery background workers.
6. External notification and AI services.

Each component communicates through configured application interfaces and network connections.

## 11. Conclusion

This Low-Level Design document describes the internal modules, processing logic, API structure, database interactions, notification mechanisms, security practices, and deployment components of the AI Innovation Tracking & Automated Follow-up Management System.

It provides the technical foundation for backend development, frontend integration, testing, and deployment.
