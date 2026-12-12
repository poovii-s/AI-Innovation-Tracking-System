# Business Requirements Document (BRD)
## AI Innovation Tracking & Automated Follow-up Management System

## 1. Project Information

- **Project Name:** AI Innovation Tracking & Automated Follow-up Management System
- **Project Category:** Enterprise Application Development
- **Purpose:** To manage employee innovation ideas, approvals, assignments, progress, deadlines, and automated follow-ups in one centralized application.

## 2. Business Background

Employees across different IT technology towers regularly identify opportunities to improve business processes, introduce automation, reduce operational costs, and implement innovative solutions.

Managing these ideas manually can result in missed follow-ups, delayed approvals, poor progress visibility, and missed deadlines.

The organization requires a centralized system to manage the complete innovation lifecycle.

## 3. Business Problem

The organization faces the following challenges:

- No centralized platform for innovation submissions.
- Difficulty tracking submitted ideas.
- Delays in reviewing and approving innovations.
- Lack of visibility into employee progress.
- Manual follow-up activities.
- Missed target completion dates.
- Difficulty identifying overdue activities.
- Lack of consolidated management reports.

## 4. Business Goals

The proposed system aims to:

1. Centralize employee innovation submissions.
2. Organize innovations by technology tower.
3. Improve the approval process.
4. Track assignments and responsibilities.
5. Monitor progress and completion dates.
6. Automate employee reminders.
7. Escalate overdue activities.
8. Provide management dashboards and reports.
9. Maintain innovation and notification history.

## 5. Stakeholders

| Stakeholder | Responsibility |
|---|---|
| Super Admin | Overall system administration |
| Innovation Manager | Monitor innovation activities |
| Tower Lead | Review and manage tower innovations |
| Employee | Submit ideas and update progress |
| Project Manager | Coordinate and monitor assigned work |
| Management | Monitor overall performance |

## 6. Business Requirements

| ID | Business Requirement |
|---|---|
| BR-01 | The organization needs a centralized innovation management platform. |
| BR-02 | Employees must be able to submit innovation ideas. |
| BR-03 | Innovations must be organized by technology tower. |
| BR-04 | Authorized managers must review submitted ideas. |
| BR-05 | Approved innovations must be assigned to responsible employees. Multiple assignment records may be used when more than one employee is involved. A formal team-assignment feature requires confirmation. |
| BR-06 | Each assigned innovation must have a target completion date. |
| BR-07 | Employees must be able to update their progress. |
| BR-08 | The system must automatically send follow-up notifications. |
| BR-09 | The system must identify overdue activities. |
| BR-10 | Overdue activities must be escalated to responsible managers and the assigned employee, as applicable to the escalation stage. |
| BR-11 | Management must be able to view innovation dashboards and reports. |
| BR-12 | The system must maintain notification history and audit records. |
| BR-13 | Employees must be able to request a deadline extension, and an authorized reviewer must approve or reject the request. The assignment deadline must only change after approval. |
| BR-14 | Employees must submit completed work for final review. An authorized manager must verify the work before the innovation is marked as Completed. |
| BR-15 | If final review identifies further work, the innovation must be returned to the employee for rework. |

## 7. Technology Towers

The system must support the following technology towers:

1. Application Development
2. Quality Assurance
3. DevOps
4. Data Engineering
5. Infrastructure Management
6. Cyber Security
7. AI & Automation

## 8. Business Process

The expected business process is:

1. Employee submits an innovation idea.
2. Tower Lead reviews the submission.
3. Tower Lead approves, rejects, or requests modifications.
4. Approved innovation is assigned to an employee or employees.
5. Target completion date is defined.
6. Employee updates progress.
7. Employee may request a deadline extension when required.
8. Authorized reviewer approves or rejects the extension request.
9. System sends automated reminders after checking the current innovation and assignment status.
10. System escalates overdue activities.
11. Employee submits completed work for final review.
12. Manager verifies the completed work.
13. Manager approves completion or requests rework.
14. Management views reports and performance.

## 9. Notification Requirements

The system must support the following notification schedule:

| Day | Notification | Channel |
|---:|---|---|
| 1 | Assignment Confirmation | WhatsApp |
| 3 | Progress Reminder | WhatsApp |
| 5 | Follow-up Reminder | Email |
| 8 | Progress Update Request | WhatsApp |
| 10 | Formal Reminder | Email |
| 12 | Personal Follow-up | Phone Call |
| 14 | Final Reminder | WhatsApp + Email |
| 15 | Deadline Notification | Manager Alert |
| 16 | Overdue Escalation | Employee + Manager |

The reminder schedule and escalation rules should be configurable by the system administrator.

Before a notification is sent, the system must check whether the innovation is completed, progress has been updated, the deadline has been extended, an extension request is pending, the assignment has changed, the reminder is due, and an equivalent notification has already been sent. Reminders must stop when the relevant work is completed or the assignment is no longer active.

## 10. Expected Business Benefits

- Centralized innovation management.
- Improved employee accountability.
- Faster approval and assignment processes.
- Better progress monitoring.
- Reduced manual follow-up work.
- Improved deadline management.
- Better management visibility.
- Reliable innovation history and reporting.

## 11. Assumptions and Decisions Requiring Confirmation

The following business decisions are not fully defined in the source requirements and require confirmation by the organization:

1. Can employees edit an innovation after submission?
2. Can rejected innovations be resubmitted?
3. Who has final approval authority?
4. Which role or roles can approve deadline extensions?
5. Does the organization require a formal team-assignment feature, or are separate employee assignments sufficient?
6. What information must employees provide when submitting an idea?
7. Is the reminder schedule calculated from the assignment date, target completion date, or another agreed baseline?
8. What are the detailed permissions for each stakeholder role?

These decisions should be confirmed before detailed implementation.

## 12. Conclusion

The AI Innovation Tracking & Automated Follow-up Management System will provide a centralized solution for managing innovation activities across the organization.

It will support the complete process from idea submission to final review, including approvals, assignments, progress tracking, deadline extension requests, automated notifications, escalations, and management reporting.
