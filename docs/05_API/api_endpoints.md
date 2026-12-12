# API Endpoints

## 1. Introduction

This document defines the REST API endpoints required for the AI Innovation Tracking & Automated Follow-up Management System.

These endpoints describe how the frontend communicates with the backend to perform authentication, user management, innovation submission, approval, assignment, progress tracking, notifications, escalation, and reporting.

## 2. API Base URL

The planned API base URL is:

```text
http://localhost:8000/api/v1
```

For production, the base URL will be configured according to the deployed backend environment.

## 3. Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate user and generate JWT token. |
| POST | `/auth/logout` | Log out the current user. |
| GET | `/auth/me` | Retrieve logged-in user details. |
| POST | `/auth/refresh` | Refresh authentication token. |

## 4. User Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Create a new user. |
| GET | `/users` | Retrieve all users. |
| GET | `/users/{user_id}` | Retrieve a specific user. |
| PUT | `/users/{user_id}` | Update user details. |
| DELETE | `/users/{user_id}` | Deactivate or remove a user according to system policy. |
| GET | `/users/roles` | Retrieve available user roles. |

## 5. Innovation Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/innovations` | Submit a new innovation. |
| GET | `/innovations` | Retrieve innovation records. |
| GET | `/innovations/{innovation_id}` | Retrieve innovation details. |
| PUT | `/innovations/{innovation_id}` | Update innovation details. |
| DELETE | `/innovations/{innovation_id}` | Delete or cancel an innovation where permitted. |
| GET | `/innovations/my` | Retrieve innovations submitted by the logged-in employee. |

## 6. Approval Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/approvals/pending` | Retrieve innovations awaiting review. |
| POST | `/approvals/{innovation_id}/approve` | Approve an innovation. |
| POST | `/approvals/{innovation_id}/reject` | Reject an innovation. |
| POST | `/approvals/{innovation_id}/request-modification` | Request changes to an innovation. |
| POST | `/approvals/{innovation_id}/resubmit` | Resubmit a modified innovation. |
| GET | `/approvals/{innovation_id}/history` | Retrieve approval history. |

## 7. Assignment Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/assignments` | Assign an approved innovation. |
| GET | `/assignments` | Retrieve all assignments. |
| GET | `/assignments/{assignment_id}` | Retrieve assignment details. |
| PUT | `/assignments/{assignment_id}` | Update assignment details. |
| GET | `/assignments/my` | Retrieve assignments for the logged-in employee. |

## 8. Progress Tracking Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/progress` | Submit an innovation progress update. |
| GET | `/progress/{innovation_id}` | Retrieve progress history for an innovation. |
| PUT | `/progress/{progress_id}` | Update a progress record where permitted. |
| POST | `/innovations/{innovation_id}/complete` | Submit innovation completion details. |

## 9. Notification Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications` | Retrieve notification records. |
| GET | `/notifications/{notification_id}` | Retrieve notification details. |
| GET | `/notifications/history` | Retrieve notification history. |
| GET | `/notifications/pending` | Retrieve pending notifications. |
| POST | `/notifications/{notification_id}/retry` | Retry a failed notification where supported. |

## 10. Escalation Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/escalations` | Retrieve escalation records. |
| GET | `/escalations/overdue` | Retrieve overdue innovations. |
| GET | `/escalations/{escalation_id}` | Retrieve escalation details. |
| PUT | `/escalations/{escalation_id}` | Update escalation details or status. |
| POST | `/escalations/{escalation_id}/resolve` | Mark an escalation as resolved. |

## 11. Reporting Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/dashboard` | Retrieve dashboard statistics. |
| GET | `/reports/innovations` | Retrieve innovation reports. |
| GET | `/reports/approvals` | Retrieve approval reports. |
| GET | `/reports/completed` | Retrieve completed innovation reports. |
| GET | `/reports/overdue` | Retrieve overdue innovation reports. |
| GET | `/reports/employees` | Retrieve employee-wise innovation reports. |

## 12. Technology Tower, Admin Configuration & Audit Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/towers` | Retrieve all technology towers. |
| POST | `/towers` | Create a new technology tower (Super Admin). |
| DELETE | `/towers/{tower_id}` | Deactivate or remove an unused technology tower (Super Admin). |
| GET | `/towers/{tower_id}` | Retrieve tower details. |
| GET | `/towers/{tower_id}/innovations` | Retrieve innovations belonging to a tower. |
| GET | `/reminder-rules` | Retrieve configurable reminder schedule & channel settings. |
| PATCH | `/reminder-rules/{rule_id}` | Update reminder day offset, channel, or active status (Super Admin). |
| GET | `/audit-logs` | Retrieve system audit logs (Super Admin / Innovation Manager). |

The system supports these technology towers:

1. Application Development
2. Quality Assurance
3. DevOps
4. Data Engineering
5. Infrastructure Management
6. Cyber Security
7. AI & Automation

## 13. API Access Control

API access must be controlled using JWT authentication and Role-Based Access Control (RBAC).

| Role | Main API Access |
|---|---|
| Super Admin | User management, roles, system configuration, and overall records. |
| Innovation Manager | Innovation monitoring, follow-up monitoring, and reports. |
| Tower Lead | Innovation review, approval, rejection, and assignment. |
| Employee | Innovation submission, assigned work, and progress updates. |
| Project Manager | Assignment monitoring, progress tracking, and project reports. |
| Management | Dashboard, reports, and overall innovation monitoring. |

Access to individual endpoints must follow the detailed permissions defined in `user_roles_and_permissions.md`.

## 14. API Implementation Rules

1. All endpoints must follow REST API conventions.
2. Protected endpoints must require valid JWT authentication.
3. User permissions must be checked before processing requests.
4. Request data must be validated.
5. API responses must follow a consistent JSON structure.
6. Appropriate HTTP status codes must be returned.
7. Errors must be handled properly.
8. Important operations must be recorded for auditing.
9. Pagination should be supported for large data lists.
10. Duplicate notification processing must be prevented.

## 15. Expected Outcome

The API endpoint structure provides a clear reference for backend development and frontend integration.

It defines the communication interfaces required to manage the complete innovation lifecycle.

## 16. Implementation Note

The endpoints listed in this document are proposed API designs based on the project requirements and planned FastAPI backend architecture.

They should not be considered implemented or operational until the corresponding backend routes, database operations, authentication, and authorization logic have been developed and tested.