/*
Project: AI Innovation Tracking & Automated Follow-up Management System
Database: Microsoft SQL Server
Purpose: Complete proposed Phase 1 database schema.

IMPORTANT:
1. This script creates a NEW database if it does not already exist.
2. It does not delete or overwrite an existing database.
3. If the database already exists, the CREATE TABLE statements will fail where
   objects already exist. Use a fresh database for a clean installation.
4. Review the sample Tower master data before using it in a real organization.
*/

IF DB_ID(N'AI_Innovation_Tracking_DB') IS NULL
BEGIN
    CREATE DATABASE AI_Innovation_Tracking_DB;
END;
GO

USE AI_Innovation_Tracking_DB;
GO

/* =========================================================
   1. MASTER TABLES
   ========================================================= */

CREATE TABLE dbo.Roles (
    role_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Roles PRIMARY KEY,
    role_name NVARCHAR(60) NOT NULL
        CONSTRAINT UQ_Roles_role_name UNIQUE,
    description NVARCHAR(300) NULL
);
GO

CREATE TABLE dbo.Towers (
    tower_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Towers PRIMARY KEY,
    tower_name NVARCHAR(100) NOT NULL
        CONSTRAINT UQ_Towers_tower_name UNIQUE,
    description NVARCHAR(500) NULL,
    is_active BIT NOT NULL
        CONSTRAINT DF_Towers_is_active DEFAULT (1)
);
GO

CREATE TABLE dbo.Employees (
    employee_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Employees PRIMARY KEY,
    employee_code VARCHAR(30) NULL,
    full_name NVARCHAR(150) NOT NULL,
    email NVARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    tower_id INT NULL,
    phone_number VARCHAR(25) NULL,
    is_active BIT NOT NULL
        CONSTRAINT DF_Employees_is_active DEFAULT (1),
    created_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Employees_created_at DEFAULT (SYSUTCDATETIME()),
    updated_at DATETIME2(0) NULL,

    CONSTRAINT UQ_Employees_email UNIQUE (email),
    CONSTRAINT FK_Employees_Roles
        FOREIGN KEY (role_id) REFERENCES dbo.Roles(role_id),
    CONSTRAINT FK_Employees_Towers
        FOREIGN KEY (tower_id) REFERENCES dbo.Towers(tower_id)
);
GO

CREATE UNIQUE INDEX UX_Employees_employee_code
ON dbo.Employees(employee_code)
WHERE employee_code IS NOT NULL;
GO

/* =========================================================
   2. INNOVATION SUBMISSION AND ASSIGNMENT
   ========================================================= */

CREATE TABLE dbo.Innovations (
    innovation_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Innovations PRIMARY KEY,
    title NVARCHAR(200) NOT NULL,
    description NVARCHAR(MAX) NOT NULL,
    problem_statement NVARCHAR(MAX) NULL,
    proposed_solution NVARCHAR(MAX) NULL,
    expected_benefits NVARCHAR(MAX) NULL,
    priority NVARCHAR(20) NOT NULL
        CONSTRAINT DF_Innovations_priority DEFAULT (N'Medium'),
    submitted_by INT NOT NULL,
    tower_id INT NOT NULL,
    status NVARCHAR(40) NOT NULL
        CONSTRAINT DF_Innovations_status DEFAULT (N'Pending Review'),
    submitted_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Innovations_submitted_at DEFAULT (SYSUTCDATETIME()),
    updated_at DATETIME2(0) NULL,

    CONSTRAINT FK_Innovations_Employees
        FOREIGN KEY (submitted_by) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT FK_Innovations_Towers
        FOREIGN KEY (tower_id) REFERENCES dbo.Towers(tower_id),
    CONSTRAINT CK_Innovations_priority
        CHECK (priority IN (N'Low', N'Medium', N'High'))
);
GO

CREATE TABLE dbo.Innovation_Assignments (
    assignment_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Innovation_Assignments PRIMARY KEY,
    innovation_id INT NOT NULL,
    assigned_employee_id INT NOT NULL,
    assigned_by INT NOT NULL,
    assigned_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Assignments_assigned_at DEFAULT (SYSUTCDATETIME()),
    target_completion_date DATE NOT NULL,
    assignment_status NVARCHAR(30) NOT NULL
        CONSTRAINT DF_Assignments_status DEFAULT (N'Active'),

    CONSTRAINT FK_Assignments_Innovations
        FOREIGN KEY (innovation_id) REFERENCES dbo.Innovations(innovation_id),
    CONSTRAINT FK_Assignments_Assignee
        FOREIGN KEY (assigned_employee_id) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT FK_Assignments_Assignor
        FOREIGN KEY (assigned_by) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_Assignments_status
        CHECK (assignment_status IN (N'Active', N'Completed', N'Cancelled', N'Reassigned'))
);
GO

/* =========================================================
   3. PROGRESS UPDATES AND APPROVAL HISTORY
   ========================================================= */

CREATE TABLE dbo.Innovation_Updates (
    update_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Innovation_Updates PRIMARY KEY,
    innovation_id INT NOT NULL,
    updated_by INT NOT NULL,
    progress_percentage TINYINT NOT NULL,
    update_description NVARCHAR(MAX) NULL,
    updated_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Innovation_Updates_updated_at DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT FK_Updates_Innovations
        FOREIGN KEY (innovation_id) REFERENCES dbo.Innovations(innovation_id),
    CONSTRAINT FK_Updates_Employees
        FOREIGN KEY (updated_by) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_Updates_progress
        CHECK (progress_percentage BETWEEN 0 AND 100)
);
GO

CREATE TABLE dbo.Approval_History (
    approval_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Approval_History PRIMARY KEY,
    innovation_id INT NOT NULL,
    reviewed_by INT NOT NULL,
    decision NVARCHAR(40) NOT NULL,
    comments NVARCHAR(MAX) NULL,
    reviewed_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Approval_History_reviewed_at DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT FK_Approval_History_Innovations
        FOREIGN KEY (innovation_id) REFERENCES dbo.Innovations(innovation_id),
    CONSTRAINT FK_Approval_History_Employees
        FOREIGN KEY (reviewed_by) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_Approval_History_decision
        CHECK (decision IN (
            N'Approved',
            N'Rejected',
            N'Modification Requested',
            N'Completion Approved',
            N'Rework Required'
        ))
);
GO

/* =========================================================
   4. DEADLINE EXTENSION REQUESTS
   Employee requests an extension; an authorized manager reviews it.
   ========================================================= */

CREATE TABLE dbo.Deadline_Extension_Requests (
    request_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Deadline_Extension_Requests PRIMARY KEY,
    assignment_id INT NOT NULL,
    requested_by INT NOT NULL,
    current_deadline DATE NOT NULL,
    requested_deadline DATE NOT NULL,
    reason NVARCHAR(1000) NOT NULL,
    request_status NVARCHAR(20) NOT NULL
        CONSTRAINT DF_Deadline_Extension_Requests_status DEFAULT (N'Pending'),
    reviewed_by INT NULL,
    review_comments NVARCHAR(1000) NULL,
    requested_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Deadline_Extension_Requests_requested_at DEFAULT (SYSUTCDATETIME()),
    reviewed_at DATETIME2(0) NULL,

    CONSTRAINT FK_Extension_Requests_Assignment
        FOREIGN KEY (assignment_id)
        REFERENCES dbo.Innovation_Assignments(assignment_id),
    CONSTRAINT FK_Extension_Requests_Requester
        FOREIGN KEY (requested_by)
        REFERENCES dbo.Employees(employee_id),
    CONSTRAINT FK_Extension_Requests_Reviewer
        FOREIGN KEY (reviewed_by)
        REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_Extension_Requests_status
        CHECK (request_status IN (N'Pending', N'Approved', N'Rejected')),
    CONSTRAINT CK_Extension_Requests_dates
        CHECK (requested_deadline > current_deadline),
    CONSTRAINT CK_Extension_Requests_review_fields
        CHECK (
            (request_status = N'Pending' AND reviewed_by IS NULL AND reviewed_at IS NULL)
            OR
            (request_status IN (N'Approved', N'Rejected')
                AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
        )
);
GO

/* =========================================================
   5. REMINDER CONFIGURATION AND NOTIFICATION LOGS
   ========================================================= */

CREATE TABLE dbo.Reminder_Rules (
    reminder_rule_id INT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Reminder_Rules PRIMARY KEY,
    rule_name NVARCHAR(100) NOT NULL,
    day_offset INT NOT NULL,
    channel NVARCHAR(30) NOT NULL,
    recipient_type NVARCHAR(30) NOT NULL,
    is_active BIT NOT NULL
        CONSTRAINT DF_Reminder_Rules_is_active DEFAULT (1),
    created_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Reminder_Rules_created_at DEFAULT (SYSUTCDATETIME()),
    updated_at DATETIME2(0) NULL,

    CONSTRAINT CK_Reminder_Rules_day_offset CHECK (day_offset >= 0),
    CONSTRAINT CK_Reminder_Rules_channel
        CHECK (channel IN (N'WhatsApp', N'Email', N'Phone Call', N'Manager Alert'))
);
GO

CREATE TABLE dbo.Notification_Logs (
    notification_id BIGINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Notification_Logs PRIMARY KEY,
    innovation_id INT NOT NULL,
    reminder_rule_id INT NULL,
    recipient_id INT NOT NULL,
    notification_type NVARCHAR(100) NOT NULL,
    channel NVARCHAR(30) NOT NULL,
    scheduled_at DATETIME2(0) NULL,
    sent_at DATETIME2(0) NULL,
    delivery_status NVARCHAR(30) NOT NULL
        CONSTRAINT DF_Notification_Logs_status DEFAULT (N'Scheduled'),
    attempt_number INT NOT NULL
        CONSTRAINT DF_Notification_Logs_attempt DEFAULT (1),
    idempotency_key VARCHAR(200) NULL,
    provider_reference NVARCHAR(200) NULL,
    error_message NVARCHAR(MAX) NULL,

    CONSTRAINT FK_Notification_Logs_Innovations
        FOREIGN KEY (innovation_id) REFERENCES dbo.Innovations(innovation_id),
    CONSTRAINT FK_Notification_Logs_Rules
        FOREIGN KEY (reminder_rule_id) REFERENCES dbo.Reminder_Rules(reminder_rule_id),
    CONSTRAINT FK_Notification_Logs_Recipients
        FOREIGN KEY (recipient_id) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_Notification_Logs_channel
        CHECK (channel IN (N'WhatsApp', N'Email', N'Phone Call', N'Manager Alert')),
    CONSTRAINT CK_Notification_Logs_status
        CHECK (delivery_status IN (N'Scheduled', N'Sent', N'Failed', N'Cancelled')),
    CONSTRAINT CK_Notification_Logs_attempt CHECK (attempt_number >= 1)
);
GO

/* One logical reminder must reuse the same key across retries.
   Example key: innovation-25-rule-3-recipient-8-deadline-2026-12-15 */
CREATE UNIQUE INDEX UX_Notification_Logs_idempotency_key
ON dbo.Notification_Logs(idempotency_key)
WHERE idempotency_key IS NOT NULL;
GO

/* =========================================================
   6. ESCALATION, ATTACHMENTS AND AUDIT
   ========================================================= */

CREATE TABLE dbo.Escalation_Logs (
    escalation_id BIGINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Escalation_Logs PRIMARY KEY,
    innovation_id INT NOT NULL,
    employee_id INT NOT NULL,
    manager_id INT NOT NULL,
    escalation_level NVARCHAR(40) NOT NULL,
    escalation_message NVARCHAR(MAX) NULL,
    escalated_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Escalation_Logs_escalated_at DEFAULT (SYSUTCDATETIME()),
    status NVARCHAR(30) NOT NULL
        CONSTRAINT DF_Escalation_Logs_status DEFAULT (N'Open'),

    CONSTRAINT FK_Escalation_Logs_Innovations
        FOREIGN KEY (innovation_id) REFERENCES dbo.Innovations(innovation_id),
    CONSTRAINT FK_Escalation_Logs_Employee
        FOREIGN KEY (employee_id) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT FK_Escalation_Logs_Manager
        FOREIGN KEY (manager_id) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_Escalation_Logs_status
        CHECK (status IN (N'Open', N'In Progress', N'Resolved', N'Closed'))
);
GO

CREATE TABLE dbo.Attachments (
    attachment_id BIGINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Attachments PRIMARY KEY,
    innovation_id INT NOT NULL,
    uploaded_by INT NOT NULL,
    file_name NVARCHAR(255) NOT NULL,
    storage_path NVARCHAR(500) NOT NULL,
    content_type NVARCHAR(150) NULL,
    file_size_bytes BIGINT NULL,
    uploaded_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Attachments_uploaded_at DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT FK_Attachments_Innovations
        FOREIGN KEY (innovation_id) REFERENCES dbo.Innovations(innovation_id),
    CONSTRAINT FK_Attachments_Employees
        FOREIGN KEY (uploaded_by) REFERENCES dbo.Employees(employee_id),
    CONSTRAINT CK_Attachments_file_size
        CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0)
);
GO

CREATE TABLE dbo.Audit_Logs (
    audit_id BIGINT IDENTITY(1,1) NOT NULL
        CONSTRAINT PK_Audit_Logs PRIMARY KEY,
    actor_employee_id INT NULL,
    action NVARCHAR(100) NOT NULL,
    entity_name NVARCHAR(100) NOT NULL,
    entity_id NVARCHAR(100) NULL,
    details NVARCHAR(MAX) NULL,
    ip_address VARCHAR(45) NULL,
    created_at DATETIME2(0) NOT NULL
        CONSTRAINT DF_Audit_Logs_created_at DEFAULT (SYSUTCDATETIME()),

    CONSTRAINT FK_Audit_Logs_Employees
        FOREIGN KEY (actor_employee_id) REFERENCES dbo.Employees(employee_id)
);
GO

/* =========================================================
   7. INDEXES
   ========================================================= */

CREATE INDEX IX_Employees_Role_Tower
ON dbo.Employees(role_id, tower_id);
GO

CREATE INDEX IX_Innovations_Status_Tower
ON dbo.Innovations(status, tower_id);
GO

CREATE INDEX IX_Innovations_Submitter_Date
ON dbo.Innovations(submitted_by, submitted_at);
GO

CREATE INDEX IX_Assignments_Employee_Status_Deadline
ON dbo.Innovation_Assignments(
    assigned_employee_id,
    assignment_status,
    target_completion_date
);
GO

CREATE INDEX IX_Assignments_Innovation_Status
ON dbo.Innovation_Assignments(innovation_id, assignment_status);
GO

CREATE INDEX IX_Updates_Innovation_Date
ON dbo.Innovation_Updates(innovation_id, updated_at DESC);
GO

CREATE INDEX IX_Approval_History_Innovation_Date
ON dbo.Approval_History(innovation_id, reviewed_at DESC);
GO

CREATE INDEX IX_Extension_Requests_Status_Date
ON dbo.Deadline_Extension_Requests(request_status, requested_at);
GO

CREATE INDEX IX_Extension_Requests_Assignment
ON dbo.Deadline_Extension_Requests(assignment_id, request_status);
GO

CREATE INDEX IX_Reminder_Rules_Active_Day
ON dbo.Reminder_Rules(is_active, day_offset);
GO

CREATE INDEX IX_Notification_Logs_Status_Scheduled
ON dbo.Notification_Logs(delivery_status, scheduled_at);
GO

CREATE INDEX IX_Notification_Logs_Innovation_Recipient
ON dbo.Notification_Logs(innovation_id, recipient_id);
GO

CREATE INDEX IX_Escalation_Logs_Status_Date
ON dbo.Escalation_Logs(status, escalated_at);
GO

CREATE INDEX IX_Audit_Logs_Entity_Date
ON dbo.Audit_Logs(entity_name, entity_id, created_at DESC);
GO

/* =========================================================
   8. STARTER MASTER DATA
   Run only once in a fresh database. Confirm tower names first.
   ========================================================= */

INSERT INTO dbo.Roles (role_name, description)
VALUES
(N'Super Admin', N'Manages the complete system'),
(N'Innovation Manager', N'Monitors innovation activities across towers'),
(N'Tower Lead', N'Reviews innovations within the assigned tower'),
(N'Employee', N'Submits innovations and updates progress'),
(N'Project Manager', N'Monitors assigned innovations and deadlines'),
(N'Management', N'Views consolidated dashboards and reports');
GO

INSERT INTO dbo.Towers (tower_name, description)
VALUES
(N'Application Development', N'Application development technology tower'),
(N'Quality Assurance', N'Quality assurance technology tower'),
(N'DevOps', N'DevOps technology tower'),
(N'Data Engineering', N'Data engineering technology tower'),
(N'Infrastructure Management', N'Infrastructure management technology tower'),
(N'Cyber Security', N'Cyber security technology tower'),
(N'AI & Automation', N'AI and automation technology tower');
GO

/* =========================================================
   END OF SCHEMA
   Notes:
   - Passwords must be stored as secure password hashes, never plain text.
   - Store uploaded files outside the database; save their storage path here.
   - Application logic must stop reminders when an innovation is completed,
     check progress/deadline-extension/assignment state before sending, and
     prevent duplicate sends using idempotency_key.
   - The assignment table models one assigned employee per assignment.
     Team assignment requires a separate team/member design if the project
     later confirms that requirement.
   ========================================================= */
