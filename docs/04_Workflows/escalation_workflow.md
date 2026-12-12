# Escalation Workflow

## 1. Introduction

The Escalation Workflow describes how the AI Innovation Tracking & Automated Follow-up Management System identifies overdue innovations and notifies the responsible employees and managers.

The purpose of this workflow is to ensure that delayed innovations receive proper attention and that managers can take necessary actions to resolve delays.

## 2. Escalation Objectives

The escalation process is designed to:

- Identify innovations that are not completed within the target deadline.
- Notify employees about overdue activities.
- Alert managers about delayed innovations.
- Maintain escalation history.
- Improve accountability and task completion.
- Help managers monitor delayed innovation activities.

## 3. Workflow Participants

- **Employee:** Receives overdue notifications and updates progress.
- **Tower Lead:** Monitors employee progress and delayed innovations.
- **Innovation Manager:** Monitors escalation activities.
- **Project Manager:** Reviews delayed innovation projects.
- **Management:** Monitors overdue activities through reports.
- **System:** Automatically checks deadlines and generates escalation notifications.

## 4. Escalation Workflow Steps

### Step 1: Deadline Monitoring

1. The system monitors all assigned innovations.
2. Each assigned innovation must have a target completion date.
3. The system checks the current status and target completion date.
4. The system identifies innovations that are approaching their deadlines.
5. The system continues monitoring until the innovation is completed or becomes overdue.

### Step 2: Deadline Notification

1. On Day 15, the system checks the innovation deadline.
2. A deadline notification is generated for the manager.
3. The manager receives information about the approaching or reached deadline.
4. The notification activity is recorded in the system.

### Step 3: Overdue Identification

1. The system checks whether the innovation has been completed.
2. If the target completion date has passed and the innovation remains incomplete, it is identified as overdue.
3. The system updates the innovation status to **Overdue**.
4. The overdue details are recorded.

### Step 4: Overdue Escalation

1. On Day 16, the system checks the overdue innovation.
2. An escalation notification is generated.
3. The employee receives an overdue notification.
4. The manager receives an escalation alert.
5. The escalation details are saved in the system.
6. The manager reviews the delayed innovation and takes appropriate action.

### Step 5: Manager Review

1. Manager logs into the system.
2. Manager opens the overdue innovations list.
3. Manager reviews the delayed innovation details.
4. Manager checks the employee's latest progress update.
5. Manager decides the necessary follow-up action.
6. The manager's action is recorded in the system.

### Step 6: Progress Update After Escalation

1. Employee logs into the system.
2. Employee views the overdue innovation.
3. Employee updates the current progress.
4. Employee provides relevant comments.
5. The system records the progress update.
6. The manager can review the updated information.

### Step 7: Escalation Closure

1. Employee completes the assigned innovation.
2. Employee submits the completion update.
3. The system records the completion details.
4. The manager reviews the completed innovation.
5. Once completion is confirmed, the escalation is considered resolved.
6. The escalation history remains available for future reference.

## 5. Escalation Conditions

| Condition | System Action |
|---|---|
| Innovation is assigned | Start deadline monitoring. |
| Deadline is approaching | Continue scheduled reminders. |
| Day 15 is reached | Send deadline notification to manager. |
| Deadline has passed and innovation is incomplete | Identify innovation as overdue. |
| Day 16 overdue condition is met | Notify employee and manager. |
| Employee updates progress | Record the latest progress. |
| Innovation is completed and confirmed | Close the escalation. |

## 6. Escalation Rules

The following rules apply to the escalation workflow:

1. Every assigned innovation must have a target completion date.
2. The system must regularly monitor innovation deadlines.
3. Only incomplete innovations past their deadlines should be marked overdue.
4. Day 15 deadline notifications must be sent to the manager.
5. Day 16 overdue escalation notifications must be sent to the employee and manager.
6. Duplicate escalation notifications must be prevented.
7. Escalation activities must be recorded.
8. Managers must be able to view overdue innovations.
9. Employee progress updates must be maintained after escalation.
10. Completed and manager-confirmed innovations must no longer generate overdue reminders.
11. Previous escalation records must be retained for tracking and auditing.

## 7. Escalation History

The system maintains escalation history to provide a record of delayed activities.

The following information should be stored:

| Field | Description |
|---|---|
| Escalation ID | Unique escalation identifier. |
| Innovation ID | Related innovation identifier. |
| Employee ID | Employee responsible for the innovation. |
| Manager ID | Manager receiving the escalation. |
| Target Completion Date | Original deadline of the innovation. |
| Escalation Date | Date the escalation was generated. |
| Escalation Reason | Reason for escalation. |
| Escalation Status | Open, In Progress, or Resolved. |
| Resolution Date | Date the escalation was resolved. |
| Created Date | Date the escalation record was created. |

## 8. Expected Outcome

The escalation workflow ensures that overdue innovations are identified and communicated to the responsible employees and managers.

It improves deadline monitoring, increases accountability, maintains escalation records, and helps management take appropriate action to reduce delays.

## 9. Implementation Note

Automated deadline checks and escalation notifications require a scheduled background processing mechanism.

The planned project architecture uses Celery and Redis for background processing. Actual automated notifications also require the relevant WhatsApp and email integrations to be configured.

If these services are not configured, escalation notifications can be simulated for demonstration purposes.