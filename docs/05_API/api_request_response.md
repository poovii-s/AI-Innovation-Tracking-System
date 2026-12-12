
# API Request and Response

## 1. Introduction

This document describes the request and response structures for the APIs used in the AI Innovation Tracking & Automated Follow-up Management System.

The backend APIs will allow the frontend application to communicate with the backend services.

The application uses REST API concepts and JSON format for exchanging data.

## 2. API Base URL

Development Base URL:

http://localhost:8000/api/v1

All API endpoints will use this base URL.

## 3. Standard Request Format

API requests should follow these guidelines:

- Use HTTP methods such as GET, POST, PUT, PATCH, and DELETE.
- Use JSON format for request bodies.
- Include authentication tokens for protected endpoints.
- Validate all incoming request data.
- Follow role-based access permissions.

Example Request:

```http
POST /api/v1/innovations
Content-Type: application/json
Authorization: Bearer <access_token>
```

Example Request Body:

```json
{
  "title": "AI-Based Test Case Generation",
  "description": "Generate test cases using AI.",
  "tower_id": 2,
  "priority": "High"
}
```

## 4. Standard Response Format

All API responses should follow a consistent structure.

Example Success Response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Example Error Response:

```json
{
  "success": false,
  "message": "An error occurred",
  "data": null
}
```

## 5. Authentication API

### 5.1 User Login

Endpoint:

POST /auth/login

Request:

```json
{
  "email": "employee@example.com",
  "password": "<password>"
}
```

Response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "<jwt_access_token>",
    "token_type": "bearer",
    "user": {
      "user_id": 101,
      "name": "Employee A",
      "role": "Employee"
    }
  }
}
```

### 5.2 Get Current User

Endpoint:

GET /auth/me

Response:

```json
{
  "success": true,
  "message": "User details retrieved successfully",
  "data": {
    "user_id": 101,
    "name": "Employee A",
    "email": "employee@example.com",
    "role": "Employee"
  }
}
```

## 6. Innovation Management APIs

### 6.1 Submit Innovation

Endpoint:

POST /innovations

Request:

```json
{
  "title": "AI-Based Test Case Generation",
  "description": "Use AI to generate test cases.",
  "tower_id": 2
}
```

Response:

```json
{
  "success": true,
  "message": "Innovation submitted successfully",
  "data": {
    "innovation_id": "INV-1001",
    "title": "AI-Based Test Case Generation",
    "status": "Submitted"
  }
}
```

### 6.2 Get All Innovations

Endpoint:

GET /innovations

Response:

```json
{
  "success": true,
  "message": "Innovations retrieved successfully",
  "data": [
    {
      "innovation_id": "INV-1001",
      "title": "AI-Based Test Case Generation",
      "tower": "Quality Assurance",
      "status": "In Progress",
      "priority": "High",
      "progress": 40
    }
  ]
}
```

### 6.3 Get Innovation Details

Endpoint:

GET /innovations/{id}

Response:

```json
{
  "success": true,
  "message": "Innovation details retrieved successfully",
  "data": {
    "innovation_id": "INV-1001",
    "title": "AI-Based Test Case Generation",
    "tower": "Quality Assurance",
    "assigned_to": "Employee B",
    "priority": "High",
    "status": "In Progress",
    "progress": 40,
    "target_completion_date": "2026-12-20"
  }
}
```

## 7. Approval APIs

### 7.1 Approve Innovation

Endpoint:

POST /approvals/{id}/approve

Request:

```json
{
  "comments": "Approved for implementation."
}
```

Response:

```json
{
  "success": true,
  "message": "Innovation approved successfully",
  "data": {
    "innovation_id": "INV-1001",
    "status": "Approved"
  }
}
```

### 7.2 Reject Innovation

Endpoint:

POST /approvals/{id}/reject

Request:

```json
{
  "reason": "Further business justification is required."
}
```

Response:

```json
{
  "success": true,
  "message": "Innovation rejected successfully",
  "data": {
    "innovation_id": "INV-1001",
    "status": "Rejected"
  }
}
```

## 8. Assignment API

### 8.1 Assign Innovation

Endpoint:

POST /assignments

Request:

```json
{
  "innovation_id": "INV-1001",
  "assigned_to": 102,
  "target_completion_date": "2026-12-20",
  "comments": "Please update progress regularly."
}
```

Response:

```json
{
  "success": true,
  "message": "Innovation assigned successfully",
  "data": {
    "assignment_id": 501,
    "innovation_id": "INV-1001",
    "assigned_to": 102,
    "target_completion_date": "2026-12-20"
  }
}
```

## 9. Progress Tracking API

### 9.1 Update Innovation Progress

Endpoint:

POST /progress

Request:

```json
{
  "innovation_id": "INV-1001",
  "progress": 40,
  "status": "In Progress",
  "comments": "Initial implementation is completed."
}
```

Response:

```json
{
  "success": true,
  "message": "Progress updated successfully",
  "data": {
    "innovation_id": "INV-1001",
    "progress": 40,
    "status": "In Progress"
  }
}
```

### 9.2 Submit Innovation for Completion Review

Endpoint:

POST /innovations/{id}/complete

Request:

```json
{
  "completion_comments": "Implementation completed and submitted for review."
}
```

Response:

```json
{
  "success": true,
  "message": "Innovation submitted for final review",
  "data": {
    "innovation_id": "INV-1001",
    "status": "Submitted for Final Review"
  }
}
```

## 10. Notification APIs

### 10.1 Get Notification History

Endpoint:

GET /notifications/history

Response:

```json
{
  "success": true,
  "message": "Notification history retrieved successfully",
  "data": [
    {
      "notification_id": 801,
      "innovation_id": "INV-1001",
      "channel": "Email",
      "notification_type": "Progress Reminder",
      "status": "Sent",
      "sent_at": "2026-12-05T10:30:00Z"
    }
  ]
}
```

### 10.2 Retry Failed Notification

Endpoint:

POST /notifications/{notification_id}/retry

Response:

```json
{
  "success": true,
  "message": "Notification retry has been queued",
  "data": {
    "notification_id": 801,
    "status": "Pending Retry"
  }
}
```

## 11. Dashboard API

### 11.1 Get Dashboard Information

Endpoint:

GET /reports/dashboard

Response:

```json
{
  "success": true,
  "message": "Dashboard information retrieved successfully",
  "data": {
    "total_innovations": 120,
    "pending_innovations": 25,
    "approved_innovations": 60,
    "completed_innovations": 30,
    "overdue_innovations": 5
  }
}
```

## 12. HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request Successful |
| 201 | Resource Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource Not Found |
| 422 | Validation Error |
| 500 | Internal Server Error |

## 13. Error Handling

The application should handle API errors properly.

Example Validation Error:

```json
{
  "success": false,
  "message": "Validation error",
  "data": {
    "field_errors": {
      "title": "Title is required"
    }
  }
}
```

Example Unauthorized Error:

```json
{
  "success": false,
  "message": "Authentication is required",
  "data": null
}
```

## 14. API Security Guidelines

- Use JWT authentication for protected APIs.
- Implement role-based authorization.
- Validate all incoming request data.
- Do not expose passwords or sensitive credentials.
- Use appropriate HTTP status codes.
- Maintain API activity and audit logs.
- Prevent unauthorized access to innovation records.

## 15. Implementation Notes

The request and response structures in this document are proposed examples for API development.

The actual API implementation must be validated against the approved requirements, database design, and API specification.

These examples do not indicate that the APIs are already implemented or operational.
