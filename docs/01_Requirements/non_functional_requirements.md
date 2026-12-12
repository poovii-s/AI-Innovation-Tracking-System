# Non-Functional Requirements

## 1. Introduction

This document defines the quality attributes and technical expectations of the AI Innovation Tracking & Automated Follow-up Management System.

## 2. Performance

- **NFR-01:** The application should load its main pages within an acceptable response time.
- **NFR-02:** The backend should process user requests efficiently.
- **NFR-03:** The system should support multiple users accessing the application simultaneously.
- **NFR-04:** Database queries should be optimized for efficient data retrieval.

## 3. Security

- **NFR-05:** User authentication must use JWT.
- **NFR-06:** The system must implement Role-Based Access Control (RBAC).
- **NFR-07:** Users must only access information permitted by their assigned roles.
- **NFR-08:** Sensitive configuration values and credentials must not be exposed in application code.
- **NFR-09:** The system should maintain audit records for important activities.

## 4. Availability and Reliability

- **NFR-10:** The application should be designed for reliable operation.
- **NFR-11:** The system should handle unexpected errors without losing stored innovation data.
- **NFR-12:** Failed notification attempts should be recorded.
- **NFR-13:** The notification process should avoid sending duplicate reminders.

## 5. Scalability

- **NFR-14:** The system architecture should support future growth in users and innovation records.
- **NFR-15:** The application should support the addition of new technology towers.
- **NFR-16:** The notification engine should support increasing notification workloads.

## 6. Usability

- **NFR-17:** The user interface should be simple and easy to understand.
- **NFR-18:** Users should be able to access features according to their roles.
- **NFR-19:** The application should provide clear status information for innovations.
- **NFR-20:** The application should provide understandable error and success messages.

## 7. Maintainability

- **NFR-21:** The application should follow a modular architecture.
- **NFR-22:** Frontend and backend components should be organized separately.
- **NFR-23:** The system should maintain structured application logs.
- **NFR-24:** Source code should be maintained using Git and GitHub.

## 8. Compatibility and Technology Requirements

- **NFR-25:** The frontend must use React JS.
- **NFR-26:** Bootstrap must be used for UI development.
- **NFR-27:** The backend must use Python FastAPI.
- **NFR-28:** Microsoft SQL Server must be used as the database.
- **NFR-29:** SQLAlchemy must be used as the ORM.
- **NFR-30:** Celery and Redis must support background processing and message queuing.
- **NFR-31:** Docker must be used to support application containerization.

## 9. Notification Reliability

- **NFR-32:** The system must maintain notification delivery history.
- **NFR-33:** Scheduled reminders must stop when an innovation is completed.
- **NFR-34:** The system must record overdue escalations.
- **NFR-35:** Notification failures should be identifiable for troubleshooting.

## 10. Assumptions Requiring Confirmation

The project document does not specify exact numerical targets for performance, availability, concurrent users, or recovery time.

The following values must be discussed and confirmed with the project guide or stakeholders before implementation:

- Expected page/API response time.
- Expected number of simultaneous users.
- Expected number of innovation records and notification jobs.
- Required application availability.
- Backup frequency and acceptable data recovery point.
- Expected recovery time after a system failure.

**Note:** No numerical targets have been assumed in this document. Add confirmed values only after stakeholder approval.

## 11. Conclusion

The system should be secure, reliable, scalable, maintainable, and easy to use. These non-functional requirements will guide the architecture, development, testing, and deployment of the application.
