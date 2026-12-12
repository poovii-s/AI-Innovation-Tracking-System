# Database Design
## AI Innovation Tracking & Automated Follow-up Management System

**Database name:** `AI_Innovation_Tracking_DB`  
**Database platform:** Microsoft SQL Server  
**ORM:** SQLAlchemy (planned backend integration)  
**Document status:** Proposed Phase 1 database design

## 1. Purpose

This document describes the proposed relational database for employee innovation submissions, tower classification, review and approval, assignments, progress tracking, deadline extension requests, reminders, notifications, escalation, attachments, and audit history.

The SQL implementation reference is `database_schema.sql`. This document and the SQL script should be kept synchronized.

## 2. Design principles

- Use a primary key for every table.
- Use foreign keys to preserve referential integrity.
- Separate master data from transaction and history records.
- Preserve review, progress, assignment, notification, escalation, and audit history.
- Store password hashes only; never store plain-text passwords.
- Use `DATETIME2` for timestamps and `DATE` for date-only deadlines.
- Use check constraints for controlled values and numeric ranges.
- Add indexes for common filters, joins, and scheduler queries.
- Enforce role-based and record-level authorization in the application/service layer.

## 3. Proposed database tables

The current SQL schema contains thirteen tables.

| # | Table | Purpose |
|---:|---|---|
| 1 | `Roles` | Application role master data |
| 2 | `Towers` | Technology tower master data |
| 3 | `Employees` | Employee account and profile information |
| 4 | `Innovations` | Employee innovation submissions |
| 5 | `Innovation_Assignments` | Employee assignment and target-date records |
| 6 | `Innovation_Updates` | Progress update history |
| 7 | `Approval_History` | Review and completion decision history |
| 8 | `Deadline_Extension_Requests` | Requests to change an assignment deadline |
| 9 | `Reminder_Rules` | Configurable reminder schedule rules |
| 10 | `Notification_Logs` | Scheduled and attempted notification history |
| 11 | `Escalation_Logs` | Overdue escalation history |
| 12 | `Attachments` | Metadata and storage reference for uploaded files |
| 13 | `Audit_Logs` | Important user/system activity history |

## 4. Table design

### 4.1 Roles

Stores role names used by role-based access control.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `role_id` | `INT IDENTITY(1,1)` | Primary key |
| `role_name` | `NVARCHAR(60)` | Required, unique |
| `description` | `NVARCHAR(300)` | Optional |

Seed role names: Super Admin, Innovation Manager, Tower Lead, Employee, Project Manager, and Management.

### 4.2 Towers

Stores the technology tower master list.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `tower_id` | `INT IDENTITY(1,1)` | Primary key |
| `tower_name` | `NVARCHAR(100)` | Required, unique |
| `description` | `NVARCHAR(500)` | Optional |
| `is_active` | `BIT` | Defaults to 1 |

### 4.3 Employees

Stores employee identity and account profile information.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `employee_id` | `INT IDENTITY(1,1)` | Primary key |
| `employee_code` | `VARCHAR(30)` | Optional; unique when supplied |
| `full_name` | `NVARCHAR(150)` | Required |
| `email` | `NVARCHAR(254)` | Required, unique |
| `password_hash` | `VARCHAR(255)` | Required; hash only |
| `role_id` | `INT` | FK to `Roles` |
| `tower_id` | `INT` | Nullable FK to `Towers` |
| `phone_number` | `VARCHAR(25)` | Optional |
| `is_active` | `BIT` | Defaults to 1 |
| `created_at` | `DATETIME2(0)` | Defaults to UTC creation time |
| `updated_at` | `DATETIME2(0)` | Optional last update timestamp |

### 4.4 Innovations

Stores submitted innovation ideas and their current lifecycle state.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `innovation_id` | `INT IDENTITY(1,1)` | Primary key |
| `title` | `NVARCHAR(200)` | Required |
| `description` | `NVARCHAR(MAX)` | Required |
| `problem_statement` | `NVARCHAR(MAX)` | Optional |
| `proposed_solution` | `NVARCHAR(MAX)` | Optional |
| `expected_benefits` | `NVARCHAR(MAX)` | Optional |
| `priority` | `NVARCHAR(20)` | Required; defaults to `Medium`; allowed: `Low`, `Medium`, `High` |
| `submitted_by` | `INT` | FK to `Employees` |
| `tower_id` | `INT` | FK to `Towers` |
| `status` | `NVARCHAR(40)` | Defaults to `Pending Review` |
| `submitted_at` | `DATETIME2(0)` | Defaults to UTC submission time |
| `updated_at` | `DATETIME2(0)` | Optional last update timestamp |

The application must validate lifecycle transitions. The SQL schema currently stores status as text and does not enforce a complete status-value list through a check constraint.

### 4.5 Innovation_Assignments

Stores assignment events. Each row represents one employee assigned to an innovation.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `assignment_id` | `INT IDENTITY(1,1)` | Primary key |
| `innovation_id` | `INT` | FK to `Innovations` |
| `assigned_employee_id` | `INT` | FK to `Employees` |
| `assigned_by` | `INT` | FK to `Employees` |
| `assigned_at` | `DATETIME2(0)` | Defaults to UTC assignment time |
| `target_completion_date` | `DATE` | Required target date |
| `assignment_status` | `NVARCHAR(30)` | Defaults to `Active`; allowed: Active, Completed, Cancelled, Reassigned |

This schema models one employee per assignment row. Multiple employees can be assigned by creating separate assignment rows. A dedicated team master and membership model is not included.

### 4.6 Innovation_Updates

Stores each progress update as a separate history record.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `update_id` | `INT IDENTITY(1,1)` | Primary key |
| `innovation_id` | `INT` | FK to `Innovations` |
| `updated_by` | `INT` | FK to `Employees` |
| `progress_percentage` | `TINYINT` | Required; check constraint 0–100 |
| `update_description` | `NVARCHAR(MAX)` | Optional |
| `updated_at` | `DATETIME2(0)` | Defaults to UTC update time |

### 4.7 Approval_History

Stores every review decision instead of replacing earlier decisions.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `approval_id` | `INT IDENTITY(1,1)` | Primary key |
| `innovation_id` | `INT` | FK to `Innovations` |
| `reviewed_by` | `INT` | FK to `Employees` |
| `decision` | `NVARCHAR(40)` | Approved, Rejected, Modification Requested, Completion Approved, or Rework Required |
| `comments` | `NVARCHAR(MAX)` | Optional |
| `reviewed_at` | `DATETIME2(0)` | Defaults to UTC review time |

### 4.8 Deadline_Extension_Requests

Stores requests to extend an assignment deadline and the review decision.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `request_id` | `INT IDENTITY(1,1)` | Primary key |
| `assignment_id` | `INT` | FK to `Innovation_Assignments` |
| `requested_by` | `INT` | FK to `Employees` |
| `current_deadline` | `DATE` | Deadline at request time |
| `requested_deadline` | `DATE` | Requested new deadline; must be later than current deadline |
| `reason` | `NVARCHAR(1000)` | Required reason |
| `request_status` | `NVARCHAR(20)` | Pending, Approved, or Rejected |
| `reviewed_by` | `INT` | Nullable FK to `Employees` |
| `review_comments` | `NVARCHAR(1000)` | Optional reviewer comments |
| `requested_at` | `DATETIME2(0)` | Defaults to UTC request time |
| `reviewed_at` | `DATETIME2(0)` | Nullable; populated after review |

A pending request must not have reviewer details. An approved or rejected request must have a reviewer and review timestamp. The application must update the assignment target date only after an authorized approval.

### 4.9 Reminder_Rules

Stores configurable reminder rules. These records define the schedule; they do not prove that a message was delivered.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `reminder_rule_id` | `INT IDENTITY(1,1)` | Primary key |
| `rule_name` | `NVARCHAR(100)` | Required |
| `day_offset` | `INT` | Required; zero or greater |
| `channel` | `NVARCHAR(30)` | WhatsApp, Email, Phone Call, or Manager Alert |
| `recipient_type` | `NVARCHAR(30)` | Intended recipient category |
| `is_active` | `BIT` | Defaults to 1 |
| `created_at` | `DATETIME2(0)` | Defaults to UTC creation time |
| `updated_at` | `DATETIME2(0)` | Optional update timestamp |

### 4.10 Notification_Logs

Stores each scheduled or attempted notification, including delivery outcome.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `notification_id` | `BIGINT IDENTITY(1,1)` | Primary key |
| `innovation_id` | `INT` | FK to `Innovations` |
| `reminder_rule_id` | `INT` | Nullable FK to `Reminder_Rules` |
| `recipient_id` | `INT` | FK to `Employees` |
| `notification_type` | `NVARCHAR(100)` | Required event/message category |
| `channel` | `NVARCHAR(30)` | WhatsApp, Email, Phone Call, or Manager Alert |
| `scheduled_at` | `DATETIME2(0)` | Nullable planned send time |
| `sent_at` | `DATETIME2(0)` | Nullable actual send time |
| `delivery_status` | `NVARCHAR(30)` | Scheduled, Sent, Failed, or Cancelled |
| `attempt_number` | `INT` | Defaults to 1; must be at least 1 |
| `idempotency_key` | `VARCHAR(200)` | Nullable unique key for a logical notification |
| `provider_reference` | `NVARCHAR(200)` | Optional external provider ID |
| `error_message` | `NVARCHAR(MAX)` | Optional failure detail |

For a multi-channel reminder, create one log row per channel and recipient. A retry for the same logical notification must reuse the same idempotency key. The unique filtered index prevents the same non-null key from being inserted more than once.

### 4.11 Escalation_Logs

Stores overdue escalation events.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `escalation_id` | `BIGINT IDENTITY(1,1)` | Primary key |
| `innovation_id` | `INT` | FK to `Innovations` |
| `employee_id` | `INT` | FK to `Employees` |
| `manager_id` | `INT` | FK to `Employees` |
| `escalation_level` | `NVARCHAR(40)` | Required escalation stage |
| `escalation_message` | `NVARCHAR(MAX)` | Optional details |
| `escalated_at` | `DATETIME2(0)` | Defaults to UTC escalation time |
| `status` | `NVARCHAR(30)` | Open, In Progress, Resolved, or Closed |

### 4.12 Attachments

Stores file metadata and a storage reference. File bytes are expected to be stored outside the relational database.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `attachment_id` | `BIGINT IDENTITY(1,1)` | Primary key |
| `innovation_id` | `INT` | FK to `Innovations` |
| `uploaded_by` | `INT` | FK to `Employees` |
| `file_name` | `NVARCHAR(255)` | Required |
| `storage_path` | `NVARCHAR(500)` | Required storage reference |
| `content_type` | `NVARCHAR(150)` | Optional MIME type |
| `file_size_bytes` | `BIGINT` | Optional; zero or greater |
| `uploaded_at` | `DATETIME2(0)` | Defaults to UTC upload time |

### 4.13 Audit_Logs

Stores important user/system actions for traceability.

| Column | SQL Server type | Constraints / meaning |
|---|---|---|
| `audit_id` | `BIGINT IDENTITY(1,1)` | Primary key |
| `actor_employee_id` | `INT` | Nullable FK to `Employees` for system-generated events |
| `action` | `NVARCHAR(100)` | Required action name |
| `entity_name` | `NVARCHAR(100)` | Affected entity/table |
| `entity_id` | `NVARCHAR(100)` | Optional affected record identifier |
| `details` | `NVARCHAR(MAX)` | Optional details |
| `ip_address` | `VARCHAR(45)` | Optional IPv4/IPv6 address |
| `created_at` | `DATETIME2(0)` | Defaults to UTC event time |

## 5. Relationship overview

- One Role can be assigned to many Employees.
- One Tower can be associated with many Employees and Innovations.
- One Employee can submit many Innovations.
- One Innovation can have many Assignments, Progress Updates, Approval History records, Notification Logs, Escalation Logs, and Attachments.
- One Assignment can have many Deadline Extension Requests.
- One Employee can request or review many deadline extensions.
- One Reminder Rule can be referenced by many Notification Logs.
- One Employee can receive many Notification Logs.
- One Employee can perform many reviews, assignments, progress updates, uploads, and audit actions.
- An Audit Log actor may be null for a system-generated event.

## 6. Indexing strategy

The SQL script defines indexes for:
- Employee role and tower lookup.
- Innovation status, tower, submitter, and submission date.
- Assignment employee, status, deadline, and innovation.
- Innovation progress and approval history.
- Deadline extension request status, date, and assignment.
- Active reminder rules and day offset.
- Notification delivery status, schedule time, innovation, and recipient.
- Escalation status and date.
- Audit entity and event date.

Indexes should be reviewed using actual query plans and realistic data volumes after implementation.

## 7. Business and application-level rules

The database constraints do not implement the complete workflow. The backend must enforce the following:

1. Only authorized roles can approve, reject, assign, review extensions, or complete an innovation.
2. An employee's completion submission must enter a pending final-review state; it must not automatically mark the innovation Completed.
3. An authorized manager verifies the submitted work and records Completion Approved or Rework Required.
4. An approved deadline extension updates the assignment deadline; a pending or rejected request does not.
5. Before sending a reminder, the scheduler checks completion, progress update, deadline extension, pending extension request, assignment changes, schedule eligibility, and prior notification history.
6. Reminders stop when the innovation is completed or the relevant assignment is no longer active.
7. Retries for the same logical notification reuse the same idempotency key.
8. Record important actions in `Audit_Logs`.

## 8. Assumptions and decisions to confirm

1. `Employees` is the canonical account table name in this SQL schema.
2. Each assignment row represents one employee. Team-level assignment administration would require additional team tables.
3. Final innovation status values and role permissions must be confirmed with the project owner.
4. The reminder schedule baseline (assignment date or deadline-relative date) must be finalized.
5. Notification provider callbacks, retry limits, quiet hours, and idempotency key format require technical decisions before production.
6. Data retention periods for audit logs, notification logs, and attachments require organizational policy confirmation.

## 9. Implementation status

This is a proposed Phase 1 database design. It does not confirm that the SQL script has been executed, a database has been provisioned, or backend APIs have been connected to SQL Server.
