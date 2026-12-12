# Business Rules
## AI Innovation Tracking & Automated Follow-up Management System

**Document Type:** Business Rules Document  
**Project Category:** Enterprise Application Development  
**Project Phase:** Phase 1 – AI-Assisted Requirement Analysis and Architecture Design  
**Status:** Draft – business-owner confirmation required for the open decisions listed at the end.

---

## 1. Purpose

This document defines the business rules that govern innovation submission, review, approval, assignment, progress monitoring, automated follow-up, escalation, completion, and reporting.

These rules are based on the project requirement document. Any rule that the project requirements do not clearly define is identified as **Pending Confirmation** instead of being treated as a finalized decision.

## 2. Scope

The rules apply to the following business areas:

- Employee innovation submissions.
- Technology-tower classification.
- Review and approval.
- Assignment to employees or teams.
- Target completion dates.
- Progress updates and completion review.
- Automated WhatsApp, Email, and Phone Call follow-ups.
- Deadline monitoring and overdue escalation.
- Management dashboards, reports, notification history, and audit records.

## 3. User Roles and Business Responsibilities

| User Role | Business responsibility stated in the requirements |
|---|---|
| Super Admin | Manages the complete application and system configuration. |
| Innovation Manager | Monitors innovation activities across all towers. |
| Tower Lead | Reviews and approves innovations within the respective tower. |
| Employee | Submits innovation ideas and updates progress on permitted records. |
| Project Manager | Monitors assigned innovations and deadlines. |
| Management | Views overall innovation performance, dashboards, and reports. |

### 3.1 Role-based access rules

1. Every user must access only the functions permitted for their assigned role.
2. Employees may submit innovation ideas and view records they are permitted to access.
3. Tower Leads may review submissions belonging to their respective towers.
4. Innovation Managers may monitor innovation activities across all towers.
5. Super Admins may configure and administer the complete system.
6. Management users may access consolidated dashboards and reports.
7. The application must enforce permissions; hiding a user-interface option alone is not sufficient.

**Pending Confirmation:** The exact approval, assignment, reporting, and completion-review permissions for Innovation Managers, Project Managers, and Super Admins must be confirmed by the project owner and maintained consistently in the permission matrix and application.

## 4. Innovation Submission Rules

1. An employee must be able to submit an innovation idea.
2. Each innovation must be classified under a relevant technology tower.
3. The system must maintain an innovation identifier.
4. The system must record the submitter and submission date.
5. The innovation record must support the information required to manage the idea, including its title, tower, assigned person or team, target completion date, priority, status, and progress where applicable.
6. Submitted innovations must enter the review process before assignment and implementation tracking.
7. The system must retain innovation records so that their progress and history can be monitored.

**Pending Confirmation:** The mandatory submission fields, whether an employee can edit a submitted innovation, and whether a rejected innovation can be resubmitted are not fully defined in the project requirements.

## 5. Review and Approval Rules

1. The respective Tower Lead must review an innovation submitted under their tower.
2. During review, the Tower Lead may:
   - Approve the innovation.
   - Reject the innovation.
   - Request modifications.
3. The system must maintain the review/approval status.
4. An innovation must be approved before it proceeds to the approved-innovation assignment step.
5. The system must maintain approval records/history.
6. A request for modification must be distinguishable from approval and rejection.

**Pending Confirmation:** The final approval authority for exceptional cases, the resubmission process after modifications, and whether another role may approve an innovation require project-owner confirmation.

## 6. Assignment and Deadline Rules

1. Approved innovations must be assignable to an employee or a team.
2. The responsible authorized user must define a target completion date.
3. The system must maintain assignment details.
4. The assigned employee or team must be able to identify the innovation for which they are responsible.
5. The system must monitor progress against the target completion date.
6. Assignment changes must be reflected in the innovation's current assignment information.

**Pending Confirmation:** The requirements do not define whether multiple employees can be assigned simultaneously, how a team is represented, who may change an assignment, or whether assignment changes reset or preserve the reminder schedule.

## 7. Progress Monitoring Rules

1. Assigned employees must be able to update innovation progress regularly.
2. The system must maintain progress information/history.
3. The system must make progress and status available to authorized users for monitoring.
4. Progress updates must be considered by the automated follow-up process before a reminder is sent.
5. A completion submission must be available for manager review.
6. Progress reaching 100% must not, by itself, be treated as final business completion unless the required final review has taken place.

## 8. Completion and Final Review Rules

1. The assigned employee must submit completed work for review.
2. The responsible manager must verify the implementation.
3. The manager must mark the innovation as completed after the final review.
4. Once an innovation is completed, all pending reminders for that innovation must automatically stop.
5. Completed innovations must remain available for authorized reporting and history.

**Pending Confirmation:** The requirements do not specify the exact status names, rejection/rework process after final review, or which manager role performs the final review in every case.

## 9. Automated Follow-up Rules

### 9.1 Supported notification channels

The system must support:

- WhatsApp.
- Email.
- Automated Phone Calls.

### 9.2 Example reminder schedule

The project requirement document gives the following example schedule for an activity with a 15-day target period:

| Timeline | Notification | Channel / recipient |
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

This is an example schedule. The system administrator must be able to configure reminder intervals and escalation rules.

### 9.3 Notification validation rules

Before sending each notification, the system must verify all of the following:

1. Whether the innovation is already completed.
2. Whether the employee has updated progress.
3. Whether the deadline has been extended.
4. Whether an extension request is pending.
5. Whether the manager has changed the assignment.
6. Whether the same notification has already been sent.

### 9.4 Notification control rules

1. If an innovation is completed, all pending reminders for it must stop automatically.
2. The system must maintain notification history/logs.
3. The system must check notification history to avoid sending the same scheduled notification more than once.
4. The reminder process must run in the background and must not require the employee to remain logged in.
5. Reminder intervals and escalation rules must be configurable by the system administrator.
6. The system must support background job processing, scheduled tasks, task queues, notification services, retry mechanisms, notification logs, escalation rules, and event-based processing as part of the planned notification engine.

**Pending Confirmation:** The requirements do not define the exact retry count, retry interval, quiet hours, employee contact-preference handling, or behavior when a notification provider is unavailable. These must be decided before production integration.

## 10. Deadline and Escalation Rules

1. The system must monitor each assigned innovation against its target completion date.
2. The system must identify delayed and overdue innovations.
3. A deadline notification must be raised to the manager on the example schedule's Day 15.
4. An overdue escalation must be raised to both the employee and manager on Day 16 in the example schedule.
5. The system must maintain escalation records/logs.
6. Escalation rules and reminder intervals must be configurable by the system administrator.
7. The system must consider deadline extensions and pending extension requests before sending reminders or escalating an innovation.

**Pending Confirmation:** The requirements do not specify who approves deadline extensions, how long an extension may be, or the exact escalation path after the initial overdue escalation.

## 11. Reporting and Audit Rules

1. Management must be able to view innovation statistics and performance reports.
2. Reports must support visibility into completion rates, pending activities, and performance.
3. The management dashboard must support overall innovation monitoring.
4. The system must maintain notification history.
5. The system must maintain audit records of system activity.
6. Access to records and reports must follow role-based permissions.

## 12. Data and Security Rules

1. Users must access only the records and actions permitted by their roles.
2. The application must protect enterprise data and employee information.
3. Confidential company information, employee records, credentials, API keys, and sensitive business documents must not be uploaded to external AI tools without explicit organizational authorization.
4. Business rules and permission decisions must be reflected consistently in the requirements, architecture, database design, API design, and application implementation.

## 13. Open Business Decisions Requiring Confirmation

The following items are not fully specified in the project requirement document and must not be silently assumed:

| No. | Open decision | Why confirmation is required |
|---|---|---|
| 1 | Can employees edit an innovation after submission? | Determines submission edit permissions and review history. |
| 2 | Can rejected innovations be resubmitted? | Determines rejection and resubmission workflow. |
| 3 | Who has final approval authority? | Determines approval permissions and workflow routing. |
| 4 | Who can approve deadline extensions? | Determines extension authorization. |
| 5 | Can multiple employees be assigned to one innovation? | Determines assignment and database relationship design. |
| 6 | What information is mandatory when submitting an idea? | Determines form validation and required fields. |
| 7 | Can Innovation Managers approve or assign, or only monitor? | Keeps role permissions consistent with the stated responsibilities. |
| 8 | Can Project Managers approve completion submissions? | Determines final-review authority. |
| 9 | Can employees view innovations submitted by other employees? | Determines record-level access. |
| 10 | Can Management access individual employee details? | Determines dashboard and report privacy. |
| 11 | Which roles can create and manage user accounts? | Determines user-administration permissions. |
| 12 | What happens to reminders after reassignment or a deadline extension? | Determines schedule recalculation and notification cancellation. |
| 13 | What retry policy applies when a notification fails? | Determines reliable notification delivery behavior. |

## 14. Rule Traceability

| Rule area | Related project requirement |
|---|---|
| User roles and access | PDF Section 3 – Identify the System Users and Their Responsibilities |
| Submission to final review | PDF Section 4 – Complete Business Workflow |
| Reminder channels and schedule | PDF Section 5 – Automated Follow-up and Notification Engine |
| Notification validation | PDF Section 5.3 – Important Business Logic |
| Background notification processing | PDF Section 5.4 – Technical Concepts |
| Functional and non-functional controls | PDF Section 7 – Requirement Analysis |
| Database history and audit records | PDF Section 9 – Database Design |
| Reporting and dashboard | PDF Sections 1, 4, and 11 |
| Enterprise data protection | PDF Section 21 – Important Guidelines for AI-Assisted Development |

## 15. Conclusion

These business rules provide a common reference for requirements analysis, architecture design, database design, workflow diagrams, API design, testing, and future application development.

Rules that are explicitly stated in the project requirements are documented as requirements. Unspecified business decisions are listed as pending confirmation and must be reviewed with the project owner before they are implemented as final behavior.
