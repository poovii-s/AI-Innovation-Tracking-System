# System Architecture Document

## 1. Introduction

The AI Innovation Tracking & Automated Follow-up Management System is a web-based application for managing employee innovation ideas, approvals, assignments, progress tracking, automated follow-ups, escalations, and management reporting.

This document describes the proposed system architecture. Components marked as proposed must be implemented and validated during later development phases.

## 2. Architecture Overview

The proposed architecture contains these components:

1. Frontend: React JS
2. UI framework: Bootstrap
3. Backend: Python FastAPI
4. Database: Microsoft SQL Server
5. ORM: SQLAlchemy
6. Authentication: JWT
7. Authorization: Role-Based Access Control (RBAC)
8. Background processing: Celery
9. Message queue: Redis
10. Notifications: WhatsApp Business Cloud API, Email SMTP/service, and voice telephony API
11. AI integration: Claude API or OpenAI API (provider and first-release use case to be confirmed)
12. Containerization: Docker

## 3. Architecture Layers

### 3.1 Presentation Layer

**Technology:** React JS and Bootstrap

**Responsibilities:**
- Display login and role-specific dashboards.
- Allow employees to submit innovation ideas.
- Display innovation details, status, assignments, and progress.
- Provide screens for review, approval, assignment, and completion verification.
- Display notification and escalation history.
- Provide management reports.

### 3.2 Application Layer

**Technology:** Python FastAPI

**Responsibilities:**
- Expose REST APIs for the frontend.
- Validate and process user requests.
- Manage innovation submission and review.
- Manage assignments and target dates.
- Record progress updates.
- Process completion submissions and manager decisions.
- Process deadline extension requests and decisions.
- Enforce authorization rules.
- Provide dashboard and reporting data.

### 3.3 Authentication and Authorization Layer

**Technologies:** JWT and RBAC

**Responsibilities:**
- Authenticate users.
- Issue and validate JWTs.
- Enforce role-based permissions on protected APIs.
- Prevent access to records outside the user's authorized scope.

Authorization must be enforced by the backend; hiding frontend controls alone is not sufficient.

### 3.4 Database Layer

**Technologies:** Microsoft SQL Server and SQLAlchemy

**Responsibilities:**
- Store users, roles, and tower information.
- Store innovation submissions and assignments.
- Store progress updates and approval history.
- Store deadline extension requests.
- Store reminder rules, notification logs, and escalation logs.
- Store attachments and audit records.

The database design is documented separately in `database_design.md` and `database_schema.sql`.

### 3.5 Background Processing Layer

**Technologies:** Celery and Redis

**Responsibilities:**
- Run scheduled reminder checks.
- Queue notification delivery tasks.
- Check whether an innovation is completed before sending a reminder.
- Check progress updates, deadline extensions, pending extension requests, assignment changes, and notification history.
- Trigger overdue escalation tasks.
- Record task and delivery outcomes.

The background process must re-check the latest assignment and innovation state before sending each notification. Duplicate prevention must be applied to retries.

### 3.6 External Integration Layer

**Proposed integrations:**
- WhatsApp Business Cloud API
- Email SMTP or an email service provider
- Voice telephony API
- Claude API or OpenAI API, if AI features are approved

**Responsibilities:**
- Deliver WhatsApp reminders.
- Deliver email reminders.
- Support phone-call follow-ups.
- Provide approved AI-assisted features, if included in the release.

External integrations require provider selection, valid accounts, credentials, and configuration. They are not considered operational until implemented and tested.

## 4. High-Level Request and Notification Flow

### 4.1 User request flow

1. A user accesses the React application.
2. The frontend sends a request to the FastAPI backend.
3. FastAPI validates the user's JWT and role permissions.
4. The application layer validates the request and applies business rules.
5. SQLAlchemy reads or updates the SQL Server database.
6. The backend returns the result to the frontend.

### 4.2 Automated notification flow

1. Celery Beat or an equivalent scheduler triggers a reminder check.
2. A Celery task is placed in Redis.
3. A Celery worker retrieves the task.
4. The worker loads the latest innovation and assignment information from SQL Server.
5. The worker checks completion, progress, deadline extension, pending extension request, assignment changes, schedule eligibility, and notification history.
6. If a reminder is still due, the worker calls the configured WhatsApp, email, or voice provider.
7. The system records the attempt and its outcome in the notification log.
8. If the deadline is overdue, the escalation workflow is triggered and recorded.

If an innovation is completed, scheduled reminders for that assignment must stop. Failed delivery attempts should be recorded and handled according to a defined retry policy.

## 5. Innovation Completion and Deadline Extension

- Employees submit completed work for review; this submission does not itself mark the innovation as completed.
- The submission enters a pending final review state.
- The authorized reviewer verifies the work and either approves completion or requests rework.
- Only after completion approval should the innovation be marked completed and its reminders stopped.
- An employee may submit a deadline extension request.
- The target deadline must only be changed after an authorized reviewer approves the request.

The exact reviewer role and approval authority must be confirmed by the project owner.

## 6. Security Considerations

- Protected APIs must require authentication.
- Backend APIs must enforce RBAC.
- Passwords must be stored using secure password hashing.
- Secrets and provider credentials must not be exposed in frontend code or source control.
- Database access must use controlled credentials and least-privilege permissions.
- Important actions and workflow decisions should be auditable.
- External API calls should handle errors without losing notification history.

## 7. Deployment View

The proposed deployment consists of:
- Web client served to users' browsers.
- FastAPI application service.
- SQL Server database service.
- Redis service.
- Celery worker and scheduler services.
- External notification and optional AI providers.

Docker is proposed for packaging application services. The hosting environment (cloud or internal company server), network topology, backup policy, and production sizing remain to be decided.

## 8. Assumptions Requiring Confirmation

1. Select Claude or OpenAI, and confirm the AI features required for the first release.
2. Select the email service provider.
3. Select the voice telephony provider.
4. Confirm cloud or internal deployment.
5. Confirm which role can approve final completion and deadline extensions.
6. Confirm the notification retry policy and operational monitoring requirements.

## 9. Conclusion

The proposed layered architecture separates the user interface, API and business logic, authentication and authorization, database, background processing, and external integrations. It provides a foundation for secure innovation management and automated follow-up workflows. Implementation and integration testing are required before the system can be considered production-ready.
