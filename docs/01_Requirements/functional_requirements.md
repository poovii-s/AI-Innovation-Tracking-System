# Functional Requirements Document
## AI Innovation Tracking & Automated Follow-up Management System

## 1. Introduction

The AI Innovation Tracking & Automated Follow-up Management System is designed to manage employee innovation ideas from submission to final completion.

This document describes the main functions that the system must provide.

## 2. User Authentication

- **FR-01:** The system must allow authorized users to log in.
- **FR-02:** The system must authenticate users using JWT-based authentication.
- **FR-03:** The system must provide access based on user roles.
- **FR-04:** The system must allow authorized users to log out.

## 3. Innovation Submission

- **FR-05:** Employees must be able to submit innovation ideas.
- **FR-06:** Employees must be able to select the relevant technology tower.
- **FR-07:** The system must store submitted innovation details.
- **FR-08:** The system must allow authorized users to view submitted innovations.

## 4. Innovation Review and Approval

- **FR-09:** Tower Leads must be able to review submitted innovations.
- **FR-10:** Tower Leads must be able to approve innovations.
- **FR-11:** Tower Leads must be able to reject innovations.
- **FR-12:** Tower Leads must be able to request modifications.
- **FR-13:** The system must maintain the approval status of each innovation.
- **FR-39:** The system must maintain a history of review decisions, reviewer details, comments, and review dates.

## 5. Assignment Management

- **FR-14:** Approved innovations must be assignable to employees or teams.
- **FR-15:** Authorized users must be able to set target completion dates.
- **FR-16:** The system must maintain assignment details.
- **FR-17:** Assigned employees must be able to view their assigned innovations.
- **FR-40:** The system must allow authorized users to change or cancel an assignment and retain the assignment history.
- **FR-41:** The system must support multiple employee assignment records for an innovation. A dedicated team-assignment feature requires confirmation and additional database design if needed.

## 6. Progress Tracking

- **FR-18:** Employees must be able to update innovation progress.
- **FR-19:** The system must maintain progress information and update history.
- **FR-20:** Employees must be able to submit completed work for final review.
- **FR-21:** Managers must be able to review submitted completed work.
- **FR-42:** When an employee submits completed work, the innovation must enter a pending final-review state and must not automatically be marked as Completed.
- **FR-43:** An authorized manager must be able to approve completion after verification.
- **FR-44:** An authorized manager must be able to return submitted work for rework with comments.
- **FR-45:** The system must allow the employee to update and resubmit work returned for rework.

## 7. Deadline Extension Management

- **FR-46:** Assigned employees must be able to request an extension to the target completion date and provide a reason.
- **FR-47:** Authorized reviewers must be able to approve or reject deadline extension requests.
- **FR-48:** The system must retain the request, requester, reviewer, reason, decision, and timestamps.
- **FR-49:** The assignment target completion date must be changed only after an authorized approval.
- **FR-50:** The notification scheduler must recognize pending and approved deadline extension requests before sending reminders.

## 8. Automated Notification Management

- **FR-22:** The system must send an assignment confirmation on Day 1 through WhatsApp.
- **FR-23:** The system must send a progress reminder on Day 3 through WhatsApp.
- **FR-24:** The system must send a follow-up reminder on Day 5 through Email.
- **FR-25:** The system must send a progress update request on Day 8 through WhatsApp.
- **FR-26:** The system must send a formal reminder on Day 10 through Email.
- **FR-27:** The system must support a personal follow-up on Day 12 through a phone call.
- **FR-28:** The system must send a final reminder on Day 14 through WhatsApp and Email.
- **FR-29:** The system must send a deadline notification to the manager on Day 15.
- **FR-30:** The system must escalate overdue activities on Day 16 to the employee and manager.
- **FR-51:** Before sending a scheduled notification, the system must check whether the innovation is completed.
- **FR-52:** Before sending a scheduled notification, the system must check whether progress has been updated.
- **FR-53:** Before sending a scheduled notification, the system must check whether the deadline has been extended or an extension request is pending.
- **FR-54:** Before sending a scheduled notification, the system must check whether the assignment has changed or is no longer active.
- **FR-55:** The system must send a notification only when its schedule is due and an equivalent notification has not already been sent.
- **FR-56:** The system must stop reminders for completed innovations and inactive or cancelled assignments.
- **FR-57:** The system must support retry handling for failed notification attempts without creating duplicate logical notifications.

## 9. Notification History and Escalation

- **FR-31:** The system must maintain notification history, including channel, recipient, schedule, delivery status, and send time.
- **FR-32:** The system must prevent duplicate notifications.
- **FR-33:** The system must stop scheduled reminders after an innovation is completed.
- **FR-34:** The system must maintain escalation logs.
- **FR-58:** The system must record the escalation level, employee, manager, message, date, and escalation status.

## 10. Dashboard and Reporting

- **FR-35:** Management must be able to view innovation information through dashboards.
- **FR-36:** Authorized users must be able to monitor innovation progress.
- **FR-37:** The system must identify overdue innovations.
- **FR-38:** The system must provide management reports.

## 11. User Role Management

The system must support the following six roles:

1. Super Admin
2. Innovation Manager
3. Tower Lead
4. Employee
5. Project Manager
6. Management

Each role must have access according to its assigned permissions. The detailed permission matrix must be maintained in `user_roles_and_permissions.md`.

## 12. Assumptions and Items Requiring Confirmation

1. The source requirements specify assignment to employees or teams. The current proposed SQL schema supports multiple employee assignment records but does not include dedicated team tables.
2. The source specifies Day 1 through Day 16 notifications but does not fully define whether the day count starts from assignment creation or another event. This must be confirmed.
3. The source identifies managers as final reviewers but does not specify the exact role authorized to approve completion or deadline extensions.
4. Notification provider accounts, delivery callbacks, retry limits, and phone-call provider are subject to technical and organizational confirmation.
5. Detailed dashboard metrics, report formats, and data export requirements need confirmation.

## 13. Conclusion

The system must support the complete innovation management lifecycle, including submission, review, approval, assignment, progress tracking, deadline extension requests, final completion review, rework, automated notifications, overdue escalation, notification history, and management reporting.
