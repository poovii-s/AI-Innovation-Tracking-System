# Database Relationships
## AI Innovation Tracking & Automated Follow-up Management System

**Database:** `AI_Innovation_Tracking_DB`  
**Status:** Proposed relational design aligned with the current SQL schema

## 1. Purpose

This document explains the primary-key/foreign-key relationships and cardinalities in the current database schema. The SQL schema contains **13 application tables**.

## 2. Entity Relationship Summary

| Parent table | Child table | Relationship | Foreign key |
|---|---|---|---|
| Roles | Employees | One-to-many | `Employees.role_id` |
| Towers | Employees | One-to-many (employee tower is optional) | `Employees.tower_id` |
| Employees | Innovations | One-to-many (submitter) | `Innovations.submitted_by` |
| Towers | Innovations | One-to-many | `Innovations.tower_id` |
| Innovations | Innovation_Assignments | One-to-many | `Innovation_Assignments.innovation_id` |
| Employees | Innovation_Assignments | One-to-many (assignee) | `Innovation_Assignments.assigned_employee_id` |
| Employees | Innovation_Assignments | One-to-many (assignor) | `Innovation_Assignments.assigned_by` |
| Innovations | Innovation_Updates | One-to-many | `Innovation_Updates.innovation_id` |
| Employees | Innovation_Updates | One-to-many (updater) | `Innovation_Updates.updated_by` |
| Innovations | Approval_History | One-to-many | `Approval_History.innovation_id` |
| Employees | Approval_History | One-to-many (reviewer) | `Approval_History.reviewed_by` |
| Innovation_Assignments | Deadline_Extension_Requests | One-to-many | `Deadline_Extension_Requests.assignment_id` |
| Employees | Deadline_Extension_Requests | One-to-many (requester) | `Deadline_Extension_Requests.requested_by` |
| Employees | Deadline_Extension_Requests | One-to-many (optional reviewer) | `Deadline_Extension_Requests.reviewed_by` |
| Reminder_Rules | Notification_Logs | One-to-many (optional rule reference) | `Notification_Logs.reminder_rule_id` |
| Innovations | Notification_Logs | One-to-many | `Notification_Logs.innovation_id` |
| Employees | Notification_Logs | One-to-many (recipient) | `Notification_Logs.recipient_id` |
| Innovations | Escalation_Logs | One-to-many | `Escalation_Logs.innovation_id` |
| Employees | Escalation_Logs | One-to-many (employee) | `Escalation_Logs.employee_id` |
| Employees | Escalation_Logs | One-to-many (manager) | `Escalation_Logs.manager_id` |
| Innovations | Attachments | One-to-many | `Attachments.innovation_id` |
| Employees | Attachments | One-to-many (uploader) | `Attachments.uploaded_by` |
| Employees | Audit_Logs | One-to-many (optional actor) | `Audit_Logs.actor_employee_id` |

## 3. Important Relationship Explanations

### 3.1 Roles and Employees
Each employee is associated with a role. A role can be associated with multiple employees. This supports role-based access control.

### 3.2 Towers and Employees / Innovations
An employee may be associated with a tower. Each innovation is classified under a tower. A tower can contain multiple employees and innovations.

### 3.3 Employees and Innovations
An employee can submit multiple innovation ideas. Each innovation stores the employee who submitted it.

### 3.4 Innovation History Tables
An innovation can have multiple assignments, progress updates, approval records, notification records, escalation records, and attachments. These one-to-many relationships preserve historical activity.

### 3.5 Deadline Extension Requests
Each deadline extension request belongs to one assignment. An employee creates the request, and an authorized employee may review it. The assignment deadline should only be changed after approval.

### 3.6 Reminder Rules and Notification Logs
One reminder rule can generate many notification log records. A notification log may have no rule reference for an ad-hoc or system-generated notification.

### 3.7 Notification Idempotency
`Notification_Logs.idempotency_key` is used to identify the same logical notification across retries and prevent duplicate sends. The application must reuse the same key when retrying the same notification. A new logical notification must receive a different key.

### 3.8 Employees and Audit Logs
An employee action can create an audit record. System-generated events may have a null actor, if permitted by the schema, while still recording the action and timestamp.

## 4. Team Assignment Considerations

The current schema does not contain dedicated `Teams` or `Team_Members` tables. `Innovation_Assignments` stores an `assigned_employee_id`, so the current structure directly represents an individual assignee. If multiple employees are assigned, multiple assignment rows may be used, subject to application rules.

If named teams, membership history, or team-level assignment are required, the database must be extended with appropriate team and membership tables after business-owner approval. This is an extension to the current schema, not a table currently present.

## 5. Referential Integrity Rules

1. Every non-null foreign key must reference an existing parent record.
2. Every innovation must reference an existing submitter and tower.
3. Every review must reference an existing innovation and reviewer.
4. Every assignment must reference an existing innovation, assignee, and assignor.
5. Every progress update must reference an existing innovation and employee.
6. Every deadline extension request must reference an existing assignment and requester.
7. Every notification must reference an existing innovation and recipient.
8. Every escalation must reference an existing innovation, employee, and manager.
9. Every attachment must reference an existing innovation and uploader.
10. An audit record may have a null actor only where the schema permits it for system-generated activity.
11. Parent deletion behavior must be explicitly configured; historical business records should normally be retained rather than cascade-deleted.

## 6. Mermaid ER Diagram

The current database ER diagram is maintained at `diagrams/database_er.mmd`. The diagram should match the table names, columns, and foreign-key relationships in `docs/03_Database/database_schema.sql`.

## 7. Table Count

The current SQL schema contains these 13 application tables:

1. `Roles`
2. `Towers`
3. `Employees`
4. `Innovations`
5. `Innovation_Assignments`
6. `Innovation_Updates`
7. `Approval_History`
8. `Deadline_Extension_Requests`
9. `Reminder_Rules`
10. `Notification_Logs`
11. `Escalation_Logs`
12. `Attachments`
13. `Audit_Logs`

## 8. Conclusion

These relationships provide the relational structure for innovation submission, review, assignment, progress monitoring, deadline extension, automated follow-up, escalation, attachments, and auditability. The design remains subject to the open business decisions recorded in `database_design.md`.
