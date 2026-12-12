# Security Architecture
## AI Innovation Tracking & Automated Follow-up Management System

## 1. Purpose

This document defines the security architecture for the AI Innovation Tracking & Automated Follow-up Management System, covering authentication, authorization, data protection, credential management, auditability, and AI governance.

## 2. Authentication Architecture

- **Mechanism:** JSON Web Token (JWT) Bearer authentication issued by the FastAPI backend.
- **Password Storage:** Passwords must never be stored in plain text or exposed in API responses. Passwords are stored in `Employees.password_hash` using strong salted hashing (e.g., bcrypt/Argon2).
- **Session Lifecycle:** Access tokens expire on a configured lifetime; logout and deactivated accounts (`Employees.is_active = 0`) prevent further access.
- **Demo Mode Distinction:** In frontend demonstration environments without a live backend, demo credentials must be clearly labeled as simulated and never persisted in browser storage.

## 3. Role-Based Access Control (RBAC)

- Every protected API endpoint validates both the authenticated user's JWT and their role permissions (`Super Admin`, `Innovation Manager`, `Tower Lead`, `Employee`, `Project Manager`, `Management`).
- UI-level route hiding is strictly a usability layer; **backend API enforcement is mandatory** for all read and write operations.
- Record-level ownership rules apply (e.g., an `Employee` may only update progress or request deadline extensions on their own assigned innovations, and view their own notifications).

## 4. Input Validation & Data Integrity

- All API payloads are validated using Pydantic schemas in FastAPI (type checks, string length bounds, controlled enums for `priority`, `status`, and `channel`).
- SQL injection is prevented by using SQLAlchemy ORM parameterized queries and database check constraints (`CK_Innovations_priority`, `CK_Updates_progress`, `CK_Extension_Requests_dates`).
- File uploads store metadata in `Attachments` while raw files reside in controlled external storage with MIME/size validation.

## 5. Secrets & Enterprise Data Protection

- Database connection strings, JWT signing keys, WhatsApp Business Cloud API tokens, SMTP credentials, Telephony API keys, and AI API keys must be stored in environment variables or a secret manager — never committed to Git or exposed in frontend bundles.
- Transport security requires HTTPS/TLS in production.
- **AI Governance (PDF Rule 8):** Confidential company data, employee records, credentials, API keys, and sensitive documents must never be uploaded to external AI tools without explicit organizational authorization.

## 6. Auditability & Monitoring

- Security-relevant and business-critical events (login, user creation/deactivation, innovation submission, approval/rejection/modification, assignment changes, completion approval, reminder configuration changes) are written to `Audit_Logs` with `actor_employee_id`, `action`, `entity_name`, `entity_id`, `details`, `ip_address`, and UTC `created_at`.
- Failed authentication and unauthorized access attempts are logged without leaking internal stack traces to clients.
