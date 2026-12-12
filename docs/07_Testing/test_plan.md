# Test Plan

## 1. Introduction

This document describes the testing plan for the AI Innovation Tracking & Automated Follow-up Management System.

The purpose of testing is to verify that the system functions correctly, meets the project requirements, protects user data, and provides a reliable experience for all user roles.

## 2. Testing Objectives

The main objectives are:

- Verify all major system functionalities.
- Validate user authentication and authorization.
- Test innovation submission and approval workflows.
- Verify assignment and progress tracking.
- Test notification and escalation processes.
- Identify and resolve software defects.
- Verify system performance and security.
- Ensure the application meets the project requirements.

## 3. Testing Scope

The following modules are included in the testing scope:

1. User Authentication
2. User Management
3. Innovation Submission
4. Innovation Approval
5. Innovation Assignment
6. Progress Tracking
7. Notification Management
8. Escalation Management
9. Dashboard and Reporting
10. Role-Based Access Control

## 4. Types of Testing

### 4.1 Functional Testing

Functional testing verifies whether each feature works according to the project requirements.

Examples:

- User login.
- Innovation submission.
- Approval and rejection.
- Innovation assignment.
- Progress updates.
- Report generation.

### 4.2 Integration Testing

Integration testing verifies communication between different system modules.

Examples:

- Frontend and backend communication.
- Backend and database communication.
- Authentication and authorization.
- Notification processing.
- Reporting data retrieval.

### 4.3 UI Testing

UI testing verifies the application's user interface.

Examples:

- Login screen display.
- Dashboard layout.
- Form validation.
- Navigation menus.
- Responsive screen layouts.

### 4.4 Security Testing

Security testing verifies that the application protects user information and prevents unauthorized access.

Examples:

- Login validation.
- Password protection.
- JWT authentication.
- Role-based access restrictions.
- Unauthorized API access prevention.

### 4.5 Performance Testing

Performance testing evaluates how the system behaves under different workloads.

Examples:

- Dashboard loading time.
- API response time.
- Multiple user requests.
- Database query performance.

### 4.6 User Acceptance Testing

User Acceptance Testing (UAT) verifies whether the application satisfies the needs of its intended users.

Users from different roles test the system and confirm whether the available features meet their requirements.

## 5. Testing Environment

| Component | Planned Technology |
|---|---|
| Frontend | React JS |
| UI Framework | Bootstrap |
| Backend | Python FastAPI |
| Database | Microsoft SQL Server |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Background Processing | Celery |
| Message Queue | Redis |
| Browser | Google Chrome, Microsoft Edge |
| Version Control | Git and GitHub |

The actual testing environment must match the technologies implemented in the application.

## 6. Testing Modules

### Module 1: Authentication Testing

Verify:

- Valid user login.
- Invalid user login.
- Empty login fields.
- Password validation.
- Logout functionality.
- Session and token validation.

### Module 2: Innovation Submission Testing

Verify:

- Successful innovation submission.
- Required field validation.
- Technology tower selection.
- Submission confirmation.
- Innovation record storage.

### Module 3: Approval Testing

Verify:

- Viewing submitted innovations.
- Approving an innovation.
- Rejecting an innovation.
- Requesting modifications.
- Resubmitting modified innovations.
- Approval history.

### Module 4: Assignment Testing

Verify:

- Assigning approved innovations.
- Selecting employees or teams.
- Setting target completion dates.
- Saving assignment details.
- Viewing assigned innovations.

### Module 5: Progress Tracking Testing

Verify:

- Submitting progress updates.
- Viewing progress history.
- Updating innovation status.
- Submitting completion details.

### Module 6: Notification Testing

Verify:

- Assignment confirmation.
- Scheduled progress reminders.
- Email notifications.
- WhatsApp notifications.
- Phone-call follow-ups.
- Notification history.
- Duplicate notification prevention.
- Stopping notifications after completion.

### Module 7: Escalation Testing

Verify:

- Deadline monitoring.
- Day 15 manager notification.
- Day 16 overdue escalation.
- Employee notification.
- Manager notification.
- Escalation history.
- Escalation resolution.

### Module 8: Reporting Testing

Verify:

- Dashboard statistics.
- Total innovation count.
- Pending innovation count.
- Approved innovation count.
- Completed innovation count.
- Overdue innovation count.
- Tower-wise reports.
- Employee-wise reports.

## 7. Entry Criteria

Testing can begin when:

1. The required application modules are available.
2. The testing environment is configured.
3. Test cases are prepared.
4. Required test accounts are available.
5. Sample testing data is prepared.

## 8. Exit Criteria

Testing can be considered complete when:

1. Planned test cases have been executed.
2. Critical defects have been resolved.
3. Important workflows work correctly.
4. Security and permission checks have been completed.
5. Test results have been documented.
6. Remaining issues have been reported.

## 9. Defect Management

All identified defects must be recorded and tracked.

Defects can be classified as follows:

| Priority | Description |
|---|---|
| Critical | Major system functionality is unavailable or the system cannot be used. |
| High | Important functionality is not working correctly. |
| Medium | A feature has a problem but the system remains usable. |
| Low | Minor UI or usability issue. |

## 10. Testing Deliverables

The following testing documents and records should be maintained:

- Test Plan.
- Test Cases.
- Test Execution Results.
- Defect Reports.
- Test Summary Report.
- User Acceptance Testing Results.

## 11. Expected Outcome

The testing process ensures that the application meets its functional and non-functional requirements.

It helps identify defects, improve system reliability, verify security, and confirm that the innovation management workflow operates correctly.

## 12. Implementation Note

This document defines the planned testing approach.

Testing results must be recorded only after the corresponding tests have actually been executed. Planned tests must not be reported as successfully completed without evidence.