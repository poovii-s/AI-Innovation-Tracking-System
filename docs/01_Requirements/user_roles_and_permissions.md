# User Roles and Permissions Document

## 1. Introduction

The AI Innovation Tracking & Automated Follow-up Management System supports six user roles.

Each role has specific responsibilities and permissions to ensure secure access and proper management of innovation activities.

## 2. User Roles

### 2.1 Super Admin

**Responsibilities**
- Manage the overall application.
- Create, update, and deactivate user accounts.
- Assign roles and permissions.
- Configure system settings.
- Monitor system activities.

**Permissions**
- Access all system modules.
- Manage users and roles.
- View all innovation records.
- Manage system configurations.

### 2.2 Innovation Manager

**Responsibilities**
- Monitor innovation submissions.
- Oversee the innovation approval process.
- Track innovation progress.
- Review innovation performance.
- Prepare innovation reports.

**Permissions**
- View innovation records across technology towers.
- Monitor approval and assignment status.
- Track progress and overdue activities.
- Access innovation reports.

### 2.3 Tower Lead

**Responsibilities**
- Review innovations submitted under their technology tower.
- Approve or reject innovation ideas.
- Request modifications.
- Assign approved innovations to employees or teams.
- Set target completion dates.
- Monitor assigned innovations.

**Permissions**
- View innovations belonging to their tower.
- Approve, reject, or request modifications.
- Assign innovations.
- Monitor employee progress.
- Review completion submissions.

### 2.4 Employee

**Responsibilities**
- Submit new innovation ideas.
- View assigned innovations.
- Update innovation progress.
- Respond to follow-up reminders.
- Submit completed innovations for review.

**Permissions**
- Submit innovation ideas.
- View their own submissions.
- View innovations assigned to them.
- Update progress on assigned innovations.
- Submit completed work for review.

### 2.5 Project Manager

**Responsibilities**
- Monitor assigned innovation projects.
- Track project deadlines.
- Follow up on delayed activities.
- Coordinate with employees and Tower Leads.
- Monitor project status.

**Permissions**
- View assigned project information.
- Monitor progress and deadlines.
- View overdue activities.
- Track escalation records.

### 2.6 Management

**Responsibilities**
- Monitor overall innovation performance.
- Review management dashboards.
- Evaluate innovation progress.
- Monitor overdue activities.
- Make strategic decisions based on reports.

**Permissions**
- View management dashboards.
- Access innovation reports.
- Monitor overall progress.
- View overdue and completed innovation records.

## 3. Role and Permission Summary

| Feature | Super Admin | Innovation Manager | Tower Lead | Employee | Project Manager | Management |
|---|---|---|---|---|---|---|
| Manage Users | Yes | No | No | No | No | No |
| Submit Innovation | Yes | Yes | Yes | Yes | Yes | No |
| Review Innovation | Yes | Yes | Yes | No | No | No |
| Approve/Reject | Yes | Yes* | Yes | No | No | No |
| Assign Innovation | Yes | Yes* | Yes | No | No | No |
| Update Progress | Yes | Yes | Yes | Yes | Yes | No |
| View Reports | Yes | Yes | Yes* | No | Yes* | Yes |
| View Dashboard | Yes | Yes | Yes | Yes* | Yes | Yes |

*Permissions marked with an asterisk require confirmation from the project owner.*

## 4. Role-Based Access Control (RBAC)

The application must implement Role-Based Access Control.

- Every user must have an assigned role.
- Each role must have defined permissions.
- Users must only access authorized features.
- Unauthorized actions must be rejected.
- Access permissions must be checked by the backend.

## 5. Security Requirements

- Passwords must be stored securely using password hashing.
- JWT must be used for authentication.
- Role permissions must be validated for protected API requests.
- Unauthorized access attempts should be recorded.
- Users must not be able to change their own permissions without authorization.

## 6. Assumptions Requiring Confirmation

The following details must be confirmed with the project owner:

1. Can Innovation Managers approve and assign innovations, or is this restricted to Tower Leads?
2. Can Project Managers approve completion submissions?
3. Can employees view innovations submitted by other employees?
4. Can Management access individual employee details?
5. Which roles can create and manage user accounts?

Do not treat the asterisk-marked permissions or the questions above as finalized until they are confirmed.

## 7. Conclusion

The role-based permission system ensures that each user can perform only the activities assigned to their role. This improves security, accountability, and workflow management.
