# Notification Workflow

## 1. Introduction

The Notification Workflow describes how the AI Innovation Tracking & Automated Follow-up Management System sends automated notifications and reminders to employees and managers.

The main purpose is to ensure that employees regularly update their innovation progress and complete assigned tasks within the target completion date.

## 2. Notification Objectives

The notification system is designed to:

- Confirm innovation assignments.
- Remind employees to update their progress.
- Follow up on pending innovations.
- Notify employees about approaching deadlines.
- Alert managers about deadline violations.
- Escalate overdue innovations.
- Maintain notification history.
- Prevent duplicate notifications.

## 3. Workflow Participants

- **Employee:** Receives assignment confirmations and progress reminders.
- **Tower Lead:** Monitors assigned innovations and employee progress.
- **Innovation Manager:** Monitors follow-up activities.
- **Project Manager:** Tracks assigned innovation progress.
- **Management:** Receives relevant management alerts and monitors reports.
- **System:** Automatically schedules and sends notifications.

## 4. Notification Schedule

The system follows the notification schedule defined in the project requirements.

| Day | Notification Type | Channel | Recipient |
|---|---|---|---|
| Day 1 | Assignment Confirmation | WhatsApp | Employee |
| Day 3 | Progress Reminder | WhatsApp | Employee |
| Day 5 | Follow-up Reminder | Email | Employee |
| Day 8 | Progress Update Request | WhatsApp | Employee |
| Day 10 | Formal Reminder | Email | Employee |
| Day 12 | Personal Follow-up | Phone Call | Employee |
| Day 14 | Final Reminder | WhatsApp + Email | Employee |
| Day 15 | Deadline Notification | Manager Alert | Manager |
| Day 16 | Overdue Escalation | Employee + Manager | Employee and Manager |

## 5. Notification Workflow Steps

### Step 1: Assignment Confirmation

1. Tower Lead assigns an approved innovation to an employee or team.
2. The system records the assignment details and target completion date.
3. The system schedules the notification process.
4. On Day 1, an assignment confirmation is sent to the employee through WhatsApp.
5. The notification confirms the assigned innovation and its deadline.

### Step 2: Progress Reminder

1. The system checks the assigned innovation status.
2. On Day 3, a progress reminder is sent through WhatsApp.
3. The employee is reminded to update the innovation progress.
4. The notification activity is recorded.

### Step 3: Follow-up Reminder

1. The system checks whether a progress update has been received.
2. On Day 5, a follow-up reminder is sent through email.
3. The employee is requested to provide the latest progress.
4. The notification history is updated.

### Step 4: Progress Update Request

1. On Day 8, the system sends a progress update request through WhatsApp.
2. The employee is reminded to submit the current progress.
3. The system records the notification details.

### Step 5: Formal Reminder

1. On Day 10, the system sends a formal reminder through email.
2. The employee is informed that the innovation is still being monitored.
3. The employee is requested to update the progress and work toward completion.
4. The notification is recorded.

### Step 6: Personal Follow-up

1. On Day 12, the system schedules a personal follow-up through a phone call.
2. The employee is contacted regarding the current innovation progress.
3. The follow-up activity is recorded in the system.

### Step 7: Final Reminder

1. On Day 14, the system sends the final reminder.
2. The reminder is sent through both WhatsApp and email.
3. The employee is informed about the approaching deadline.
4. The notification history is updated.

### Step 8: Deadline Notification

1. On Day 15, the system checks the innovation deadline.
2. A deadline notification is generated for the manager.
3. The manager is informed about the innovation's deadline status.
4. The notification activity is recorded.

### Step 9: Overdue Escalation

1. On Day 16, the system checks whether the innovation has been completed.
2. If the innovation remains incomplete and is overdue, an escalation notification is generated.
3. The employee and manager receive the overdue notification.
4. The escalation details are recorded.
5. The manager can review the overdue innovation and take appropriate action.

## 6. Notification Processing Rules

The following rules apply to notification processing:

1. Notifications must follow the defined schedule.
2. Each notification must be associated with an innovation assignment.
3. Duplicate notifications must be prevented.
4. Notifications must not be sent after an innovation is completed.
5. Notification delivery status must be recorded.
6. Failed notification attempts should be logged.
7. Notifications must be sent only to the intended recipients.
8. The system must maintain notification history.
9. Overdue notifications must be recorded separately as escalation activities.
10. The system must check the latest innovation status before sending a scheduled notification.

## 7. Notification History

The system maintains a notification history for tracking and monitoring.

The following information should be stored:

| Field | Description |
|---|---|
| Notification ID | Unique notification identifier. |
| Innovation ID | Related innovation identifier. |
| Recipient | Employee or manager receiving the notification. |
| Notification Type | Type of reminder or alert. |
| Notification Channel | WhatsApp, Email, or Phone Call. |
| Scheduled Date | Date the notification is scheduled. |
| Sent Date | Actual date the notification was sent. |
| Delivery Status | Pending, Sent, Failed, or Delivered where supported. |
| Created Date | Date the notification record was created. |

## 8. Expected Outcome

The notification workflow provides a structured automated follow-up process for assigned innovations.

It helps employees stay informed about their responsibilities, encourages regular progress updates, alerts managers about approaching deadlines, and ensures overdue activities are escalated.

**Implementation note:** WhatsApp, email, and phone-call notifications require external service integrations and valid credentials. If these integrations are not configured, the system can demonstrate the notification workflow using simulated notifications instead.