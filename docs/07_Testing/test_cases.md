# Test Cases

## 1. Introduction

This document contains the test cases for the AI Innovation Tracking & Automated Follow-up Management System.

Test cases are designed to verify the functionality of different system modules and ensure that the application works according to the project requirements.

## 2. Test Case Format

Each test case contains the following information:

- Test Case ID
- Test Scenario
- Preconditions
- Test Steps
- Expected Result
- Actual Result
- Status

## 3. Authentication Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_AUTH_001 | Login with valid credentials. | User should successfully log in. |
| TC_AUTH_002 | Login with invalid credentials. | System should display an error message. |
| TC_AUTH_003 | Login with empty fields. | System should display validation messages. |
| TC_AUTH_004 | Logout from the application. | User session should be terminated. |
| TC_AUTH_005 | Access a protected page without authentication. | System should deny unauthorized access. |

## 4. Innovation Submission Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_INN_001 | Submit an innovation with valid details and priority. | Innovation should be submitted successfully with the selected priority. |
| TC_INN_002 | Submit an innovation without a title. | System should display a validation message. |
| TC_INN_003 | Submit an innovation without a description. | System should display a validation message. |
| TC_INN_004 | Select a technology tower. | Selected tower should be saved. |
| TC_INN_005 | View submitted innovation details. | Correct innovation details should be displayed. |

## 5. Approval Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_APP_001 | Tower Lead views pending innovations. | Pending innovations should be displayed. |
| TC_APP_002 | Approve an innovation. | Innovation status should change to Approved. |
| TC_APP_003 | Reject an innovation with a reason. | Innovation status should change to Rejected and reason should be recorded. |
| TC_APP_004 | Request modification. | Innovation status should change to Modification Requested. |
| TC_APP_005 | Employee resubmits a modified innovation. | Updated innovation should be available for review. |
| TC_APP_006 | Unauthorized user attempts approval. | System should deny the operation. |

## 6. Assignment Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_ASG_001 | Assign an approved innovation. | Assignment should be created successfully. |
| TC_ASG_002 | Assign an innovation without selecting an employee. | System should display a validation message. |
| TC_ASG_003 | Set a target completion date. | Target date should be saved. |
| TC_ASG_004 | View assigned innovations. | Correct assignment details should be displayed. |
| TC_ASG_005 | Attempt to assign a rejected innovation. | System should prevent the assignment. |

## 7. Progress Tracking Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_PRO_001 | Employee submits a progress update. | Progress update should be saved. |
| TC_PRO_002 | Employee views progress history. | Previous progress records should be displayed. |
| TC_PRO_003 | Employee updates innovation status. | Status should be updated according to permissions and workflow rules. |
| TC_PRO_004 | Employee submits completion details. | Completion details should be recorded. |
| TC_PRO_005 | Unauthorized employee attempts to update another employee's innovation. | System should deny the operation. |

## 8. Notification Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_NOT_001 | Innovation assignment is created. | Day 1 assignment confirmation should be scheduled. |
| TC_NOT_002 | Day 3 reminder is triggered. | Progress reminder should be generated. |
| TC_NOT_003 | Day 5 reminder is triggered. | Email follow-up should be generated. |
| TC_NOT_004 | Day 8 reminder is triggered. | Progress update request should be generated. |
| TC_NOT_005 | Day 10 reminder is triggered. | Formal email reminder should be generated. |
| TC_NOT_006 | Day 12 follow-up is triggered. | Phone-call follow-up should be scheduled. |
| TC_NOT_007 | Day 14 reminder is triggered. | WhatsApp and email reminders should be generated. |
| TC_NOT_008 | Day 15 deadline is reached. | Manager deadline notification should be generated. |
| TC_NOT_009 | Day 16 overdue condition is met. | Escalation notification should be generated for employee and manager. |
| TC_NOT_010 | Innovation is completed before a scheduled reminder. | Further reminders should stop. |
| TC_NOT_011 | Duplicate notification processing occurs. | Duplicate notifications should be prevented. |

## 9. Escalation Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_ESC_001 | Innovation approaches its deadline. | System should continue deadline monitoring. |
| TC_ESC_002 | Day 15 deadline notification is triggered. | Manager should receive a deadline alert. |
| TC_ESC_003 | Innovation remains incomplete after its deadline. | Innovation should be identified as overdue. |
| TC_ESC_004 | Day 16 escalation is triggered. | Employee and manager should receive escalation notifications. |
| TC_ESC_005 | Employee updates overdue innovation progress. | Latest progress should be recorded. |
| TC_ESC_006 | Overdue innovation is completed and confirmed. | Escalation should be marked as resolved. |
| TC_ESC_007 | Manager views escalation history. | Previous escalation records should be displayed. |

## 10. Reporting Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_REP_001 | Open management dashboard. | Dashboard should display innovation statistics. |
| TC_REP_002 | View approved innovation count. | Correct approved count should be displayed. |
| TC_REP_003 | View completed innovation count. | Correct completed count should be displayed. |
| TC_REP_004 | View overdue innovation count. | Correct overdue count should be displayed. |
| TC_REP_005 | View tower-wise reports. | Innovation data should be grouped by technology tower. |
| TC_REP_006 | View employee-wise reports. | Employee innovation details should be displayed. |

## 11. Role-Based Access Control Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_RBAC_001 | Super Admin accesses user management. | Access should be allowed. |
| TC_RBAC_002 | Employee accesses restricted user management. | Access should be denied. |
| TC_RBAC_003 | Tower Lead accesses approval functions. | Access should be allowed according to permissions. |
| TC_RBAC_004 | Management accesses management reports. | Access should be allowed. |
| TC_RBAC_005 | User attempts an operation outside their assigned permissions. | System should deny the operation. |

## 12. Admin Configuration & Audit Log Test Cases

| Test Case ID | Test Scenario | Expected Result |
|---|---|---|
| TC_CFG_001 | Super Admin adds a new technology tower. | New tower should be saved and selectable in submission forms. |
| TC_CFG_002 | Super Admin updates reminder schedule interval or toggles notification channel. | Updated rule should apply to subsequent reminder scheduling. |
| TC_AUD_001 | User performs submission, approval, assignment, or user update. | Audit log entry should record actor, action, entity, and timestamp. |

## 13. Test Execution Record

The following format should be used to record actual test execution results.

| Test Case ID | Actual Result | Status | Remarks |
|---|---|---|---|
| TC_AUTH_001 | To be recorded during testing. | Not Executed | Pending execution. |
| TC_INN_001 | To be recorded during testing. | Not Executed | Pending execution. |
| TC_APP_002 | To be recorded during testing. | Not Executed | Pending execution. |
| TC_ASG_001 | To be recorded during testing. | Not Executed | Pending execution. |
| TC_PRO_001 | To be recorded during testing. | Not Executed | Pending execution. |
| TC_NOT_001 | To be recorded during testing. | Not Executed | Pending execution. |
| TC_ESC_003 | To be recorded during testing. | Not Executed | Pending execution. |
| TC_REP_001 | To be recorded during testing. | Not Executed | Pending execution. |

## 14. Test Result Status

The following statuses are used during test execution:

| Status | Description |
|---|---|
| Not Executed | Test case has not yet been executed. |
| Pass | Actual result matches the expected result. |
| Fail | Actual result does not match the expected result. |
| Blocked | Test execution cannot continue because of a dependency or issue. |

## 15. Expected Outcome

These test cases provide a structured approach for validating the major functionalities of the AI Innovation Tracking & Automated Follow-up Management System.

They help verify that the application supports the required workflows, handles user permissions correctly, tracks innovation progress, and manages notifications and escalations.

## 16. Implementation Note

These are planned test cases. Actual results and Pass/Fail statuses must be updated only after executing the tests against the application.

External WhatsApp, email, and phone-call tests require their respective integrations to be configured. If the application uses simulated notifications, test results must clearly identify them as simulated.