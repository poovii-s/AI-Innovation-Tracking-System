# API Specification

## 1. Introduction

This document describes the API specifications for the AI Innovation Tracking & Automated Follow-up Management System.

The system uses REST APIs to enable communication between the frontend application and backend services.

The backend is planned to use Python FastAPI, while the frontend uses React JS.

The APIs handle user authentication, innovation submission, approval, assignment, progress tracking, notifications, escalation, and management reporting.

## 2. API Objectives

The API layer is designed to:

- Provide communication between frontend and backend.
- Manage user authentication and authorization.
- Support innovation submission and review.
- Handle innovation assignment and progress updates.
- Manage automated notifications.
- Track overdue innovations and escalations.
- Provide data for management dashboards and reports.

## 3. Technology Stack

| Component | Technology |
|---|---|
| API Framework | Python FastAPI |
| Frontend | React JS |
| Database | Microsoft SQL Server |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Authorization | Role-Based Access Control (RBAC) |
| Background Processing | Celery |
| Message Queue | Redis |

## 4. API Communication

The system follows REST API principles.

- **Request Format:** JSON
- **Response Format:** JSON
- **Authentication:** JWT Bearer Token
- **Communication Protocol:** HTTP/HTTPS
- **API Architecture:** RESTful Architecture

Example API request:

```http
GET /api/v1/innovations
Authorization: Bearer <access_token>
```

Example API response:

```json
{
  "success": true,
  "message": "Innovations retrieved successfully",
  "data": []
}
```

## 5. API Modules

The system contains the following API modules:

### 5.1 Authentication APIs

These APIs manage user login and authentication.

Main operations:

- User login.
- User logout.
- Token generation.
- Token validation.
- User profile retrieval.

### 5.2 User Management APIs

These APIs manage system users and their roles.

Main operations:

- Create user.
- View users.
- Update user details.
- Deactivate user.
- Assign user roles.

### 5.3 Innovation Management APIs

These APIs manage innovation submissions and records.

Main operations:

- Submit innovation.
- View innovations.
- View innovation details.
- Update innovation details.
- Delete or cancel an innovation where permitted.

### 5.4 Approval Management APIs

These APIs manage the innovation approval process.

Main operations:

- View pending approvals.
- Approve innovation.
- Reject innovation.
- Request modification.
- Resubmit modified innovation.
- View approval history.

### 5.5 Assignment Management APIs

These APIs manage approved innovation assignments.

Main operations:

- Assign innovation.
- Update assignment details.
- Set target completion date.
- View assigned innovations.

### 5.6 Progress Tracking APIs

These APIs manage employee progress updates.

Main operations:

- Submit progress update.
- View progress history.
- Update innovation status.
- Submit completion update.

### 5.7 Notification APIs

These APIs manage notification records and follow-up activities.

Main operations:

- Create notification.
- View notification history.
- View notification status.
- Track failed notifications.
- Manage scheduled notifications.

### 5.8 Escalation APIs

These APIs manage overdue innovation activities.

Main operations:

- View overdue innovations.
- Generate escalation records.
- View escalation history.
- Update escalation status.
- Resolve escalation.

### 5.9 Reporting APIs

These APIs provide information for management dashboards.

Main operations:

- View total innovations.
- View pending innovations.
- View approved innovations.
- View rejected innovations.
- View completed innovations.
- View overdue innovations.
- Generate management reports.

## 6. Authentication and Authorization

The system uses JSON Web Token (JWT) authentication.

1. User enters login credentials.
2. Backend validates the credentials.
3. Backend generates an access token.
4. Frontend stores the token securely.
5. Frontend sends the token with protected API requests.
6. Backend validates the token before processing requests.

Role-Based Access Control (RBAC) determines which APIs a user can access.

The system supports six roles:

- Super Admin
- Innovation Manager
- Tower Lead
- Employee
- Project Manager
- Management

Users can perform operations only when their assigned role has the required permissions.

## 7. Standard API Response

Successful response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "An error occurred",
  "data": null
}
```

## 8. HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request completed successfully. |
| 201 | Resource created successfully. |
| 400 | Bad request. |
| 401 | Unauthorized access. |
| 403 | Forbidden access. |
| 404 | Requested resource not found. |
| 422 | Validation error. |
| 500 | Internal server error. |

## 9. API Security

The following security practices must be followed:

1. All protected APIs must require authentication.
2. JWT tokens must be validated.
3. Role-based permissions must be enforced.
4. Passwords must be stored using secure hashing.
5. Input data must be validated.
6. Sensitive information must not be exposed in API responses.
7. HTTPS must be used in production.
8. Unauthorized requests must be rejected.
9. API errors must not expose internal system details.

## 10. Expected Outcome

The API layer provides a structured communication interface between the frontend and backend.

It supports the complete innovation management process, including authentication, submission, approval, assignment, progress tracking, notifications, escalation, and reporting.

## 11. Implementation Note

This document describes the planned backend API architecture using Python FastAPI.

The actual availability of these APIs depends on backend implementation. Frontend demonstration features should not be considered proof that the corresponding FastAPI endpoints or external integrations are operational.