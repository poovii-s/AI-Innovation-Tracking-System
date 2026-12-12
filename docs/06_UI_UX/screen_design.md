# Screen Design

## 1. Introduction

This document describes the user interface screen designs for the AI Innovation Tracking & Automated Follow-up Management System.

The system provides different screens based on user roles and permissions. The interface is designed to make innovation submission, approval, assignment, progress tracking, notifications, and reporting simple and accessible.

## 2. UI Technology

| Component | Technology |
|---|---|
| Frontend Framework | React JS |
| UI Framework | Bootstrap |
| Styling | CSS |
| API Communication | REST APIs |
| Authentication | JWT |
| Authorization | Role-Based Access Control (RBAC) |

## 3. Login Screen

### Purpose

Allows authorized users to access the system.

### Screen Elements

- Application name and logo area.
- Username or email field.
- Password field.
- Login button.
- Login validation messages.

### Functionality

1. User enters login credentials.
2. User clicks the Login button.
3. System validates the credentials.
4. If valid, the user is redirected to the appropriate dashboard.
5. If invalid, an error message is displayed.

## 4. Employee Dashboard

### Purpose

Allows employees to submit innovation ideas and monitor their assigned innovations.

### Screen Elements

- Dashboard summary cards.
- Total submitted innovations.
- Approved innovations.
- Pending innovations.
- Assigned innovations.
- Completed innovations.
- Recent innovation activities.
- Notifications and reminders.

### Functionality

Employees can:

- View their innovation submissions.
- Submit new innovation ideas.
- View approval status.
- View assigned innovations.
- Update innovation progress.
- Submit completion details.
- View notifications.

## 5. Innovation Submission Screen

### Purpose

Allows employees to submit new innovation ideas.

### Screen Elements

- Innovation title.
- Innovation description.
- Problem statement, proposed solution, and expected benefits.
- Technology tower selection.
- Priority selection (`High`, `Medium`, `Low`).
- Submit button.
- Cancel button.

### Functionality

1. Employee enters the innovation title.
2. Employee provides the innovation description.
3. Employee selects the relevant technology tower.
4. Employee submits the form.
5. System validates and stores the information.
6. A submission confirmation is displayed.

## 6. Tower Lead Dashboard

### Purpose

Allows Tower Leads to review and manage innovation ideas submitted under their responsibility.

### Screen Elements

- Total submitted innovations.
- Pending approvals.
- Approved innovations.
- Rejected innovations.
- Modification requests.
- Innovation review list.

### Functionality

Tower Leads can:

- View submitted innovations.
- Review innovation details.
- Approve innovations.
- Reject innovations with reasons.
- Request modifications.
- Assign approved innovations.
- Set target completion dates.
- Monitor assigned innovation progress.

## 7. Innovation Approval Screen

### Purpose

Allows Tower Leads to evaluate submitted innovation ideas.

### Screen Elements

- Innovation title.
- Innovation description.
- Employee details.
- Technology tower.
- Submission date.
- Approval status.
- Review comments.
- Approve button.
- Reject button.
- Request Modification button.

### Functionality

Tower Leads review the innovation and select an appropriate decision.

The system records the decision and updates the innovation status.

## 8. Innovation Assignment Screen

### Purpose

Allows authorized users to assign approved innovations to employees or teams.

### Screen Elements

- Innovation details.
- Employee or team selection.
- Target completion date.
- Assignment comments.
- Assign button.

### Functionality

1. Authorized user selects an approved innovation.
2. User selects the responsible employee or team.
3. User defines the target completion date.
4. User confirms the assignment.
5. System stores the assignment details.
6. Assignment confirmation is generated.

## 9. Employee Progress Update Screen

### Purpose

Allows employees to update the progress of their assigned innovations.

### Screen Elements

- Innovation details.
- Assigned date.
- Target completion date.
- Current status.
- Progress update field.
- Progress comments.
- Submit update button.

### Functionality

Employees can:

- View assigned innovation details.
- Enter current progress.
- Add progress comments.
- Submit progress updates.
- View previous progress records.
- Submit completion details.

## 10. Notification Dashboard

### Purpose

Allows users to view notification and follow-up activities.

### Screen Elements

- Notification list.
- Notification type.
- Notification channel.
- Notification date.
- Recipient details.
- Delivery status.

### Functionality

Authorized users can:

- View notification history.
- Track pending notifications.
- Check notification status.
- Review failed notifications.
- Monitor follow-up activities.

## 11. Escalation Dashboard

### Purpose

Allows managers to monitor overdue innovations and escalation activities.

### Screen Elements

- Total overdue innovations.
- Employee details.
- Innovation details.
- Target completion date.
- Overdue status.
- Escalation date.
- Escalation history.

### Functionality

Managers can:

- View overdue innovations.
- Review delayed activities.
- Check employee progress.
- View escalation history.
- Monitor escalation status.
- Review resolved escalations.

## 12. Management Dashboard

### Purpose

Provides management with an overall view of innovation activities across technology towers.

### Screen Elements

- Total innovations.
- Pending innovations.
- Approved innovations.
- Rejected innovations.
- In-progress innovations.
- Completed innovations.
- Overdue innovations.
- Tower-wise innovation summary.
- Employee-wise innovation summary.
- Innovation activity reports.

### Functionality

Management can:

- Monitor overall innovation performance.
- View innovation statistics.
- Compare technology tower activities.
- Track completed and pending innovations.
- Review overdue activities.
- Access management reports.

## 13. Super Admin Dashboard

### Purpose

Allows the Super Admin to manage users, roles, and system configurations.

### Screen Elements

- Total users.
- User management.
- Role management.
- Technology tower management.
- Reminder configuration (Day 1–16 intervals and escalation rules).
- Notification configuration (WhatsApp, Email, Phone Call, Manager Alert channel toggles).
- Audit logs viewer.
- System configuration options.
- Overall system statistics.

### Functionality

Super Admin can:

- Create users.
- Update user details.
- Deactivate users.
- Assign roles.
- Manage technology towers.
- Configure reminder intervals and notification channels.
- Inspect audit logs.
- Configure system settings.

## 14. Common UI Design Guidelines

The following guidelines apply to all screens:

1. The interface must be simple and user-friendly.
2. Navigation must be consistent across the application.
3. Screens must display information according to user permissions.
4. Forms must include proper validation.
5. Error and success messages must be clear.
6. Tables must support easy data viewing.
7. Dashboard cards must display important statistics.
8. The interface should support responsive layouts.
9. Important actions must display confirmation messages where necessary.
10. Sensitive information must be protected.

## 15. Expected Outcome

The screen design provides a clear structure for developing the frontend application.

It ensures that each user role has access to the screens and functions required to perform their responsibilities in the innovation management process.

## 16. Implementation Note

This document describes the planned UI screens and functionality based on the project requirements.

The actual screens may vary depending on the implemented frontend application. Features described here should be verified against the working application before being considered completed.