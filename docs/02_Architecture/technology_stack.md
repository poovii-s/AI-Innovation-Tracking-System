
# Technology Stack
## AI Innovation Tracking & Automated Follow-up Management System

### 1. Frontend & UI Framework
**Technologies:** React.js & Bootstrap

**Purpose:**
- Build Employee, Tower Lead, Admin and Management dashboards.
- Provide innovation submission and progress update screens.
- Display reports, notifications and approval status.
- Provide responsive, consistent UI components and role-based interfaces.

**Reason:** React supports reusable UI components and interactive dashboards, while Bootstrap provides standardized responsive grids, forms, cards, tables, and modal components.

### 2. Backend
**Technology:** Python FastAPI

**Purpose:**
- Provide REST API endpoints.
- Handle authentication and authorization.
- Process innovation submissions, approvals and assignments.
- Manage progress tracking and deadline extension requests.
- Coordinate notification requests and AI-assisted features.

**Reason:** FastAPI supports API development, validation and automatic API documentation.

### 3. Database & ORM
**Technologies:** Microsoft SQL Server & SQLAlchemy

**Purpose:**
- Store employee and tower information.
- Maintain innovation, assignment and approval records.
- Store progress updates and deadline extension requests.
- Maintain notification, escalation and audit logs.
- Provide clean, parameterized relational object mapping between FastAPI services and SQL Server.

**Reason:** SQL Server provides relational data management, constraints and transaction support; SQLAlchemy prevents SQL injection via parameterized queries and simplifies schema modeling.

### 4. Authentication and Security
**Technologies:**
- JWT (JSON Web Token)
- Password Hashing
- Role-Based Access Control (RBAC)

**Purpose:**
- Authenticate users.
- Restrict access based on user roles.
- Protect passwords and sensitive information.
- Validate permissions for system operations.

### 5. Notification Services
**Channels:**
- WhatsApp Business Cloud API
- Email Service (SMTP)
- Voice/Phone Call Service (Telephony API)

**Purpose:**
- Send assignment confirmations.
- Send scheduled progress reminders.
- Notify employees and managers about deadlines.
- Trigger overdue escalation alerts.

**Note:** Actual service providers and API credentials are to be finalized.

### 6. Background Processing and Scheduling
**Technologies:**
- Celery – Background task processing.
- Redis – Message broker and task coordination.

**Purpose:**
- Monitor target completion dates.
- Trigger scheduled reminders.
- Identify overdue innovations.
- Process notification tasks asynchronously.
- Retry failed notification tasks.
- Initiate escalation notifications.

**Reason:** Celery and Redis support scheduled and background task execution without blocking the main API.

### 7. AI Integration
**Technology:** Claude API or OpenAI API (to be finalized).

**Purpose:**
- Assist in summarizing submitted innovations.
- Support innovation description analysis.
- Generate concise progress summaries.
- Assist managers in understanding innovation updates.

**Note:** AI-generated outputs are suggestions. Approval, rejection and completion decisions remain with authorized users. API provider and integration details are pending finalization.

### 8. Development Tools
- Visual Studio Code – Code editing.
- Git – Version control.
- GitHub – Repository hosting.
- Mermaid Live Editor – Diagram validation.
- Swagger UI – API documentation and testing.
- Docker – Application containerization.

### 9. Testing
- Pytest – Backend testing.
- API Testing – Endpoint validation.
- Security Testing – Authentication and access control.
- Integration Testing – Database and notification workflows.
- User Acceptance Testing – Business workflow validation.

### 10. Deployment
**Proposed Components:**
- React.js Frontend Hosting.
- FastAPI Backend Hosting.
- Microsoft SQL Server Database.
- Celery Background Workers.
- Redis Service.
- Notification Integrations.
- AI API Integration.
- Logging and Monitoring.

**Note:** Hosting provider, infrastructure specifications and production configuration are pending finalization.

### 11. Technology Selection Status

| Component | Technology | Status |
|---|---|---|
| Frontend | React.js | Proposed |
| UI Framework | Bootstrap | Proposed |
| Backend | Python FastAPI | Proposed |
| Database | Microsoft SQL Server | Proposed |
| ORM | SQLAlchemy | Proposed |
| Authentication | JWT | Proposed |
| Authorization | Role-Based Access Control (RBAC) | Proposed |
| Background Processing | Celery | Proposed |
| Message Broker | Redis | Proposed |
| WhatsApp | WhatsApp Business Cloud API | Proposed |
| Email | SMTP / Email Service | Proposed |
| Voice Calls | Telephony API | Proposed |
| AI Integration | Claude API / OpenAI API | To be finalized |
| Version Control | Git and GitHub | Proposed |
| Deployment | Docker | Proposed |

All technologies listed above are proposed for the system design. Actual implementation, provider selection and deployment configuration are not yet confirmed.
