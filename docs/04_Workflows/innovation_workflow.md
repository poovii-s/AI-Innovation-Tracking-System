# Innovation Workflow

## 1. Introduction

The Innovation Workflow describes the process of submitting, reviewing, approving, assigning, tracking, and completing innovation ideas in the AI Innovation Tracking & Automated Follow-up Management System.

The workflow ensures that every innovation idea is reviewed, assigned to responsible employees, monitored, and verified before it is marked as completed.

## 2. Workflow Participants

- **Employee:** Submits innovation ideas and updates progress.
- **Tower Lead:** Reviews submitted ideas and approves, rejects, or requests modifications.
- **Innovation Manager:** Monitors innovation activities and coordinates the process.
- **Project Manager:** Monitors assigned innovation projects and their progress.
- **Management:** Views innovation progress and reports.
- **Super Admin:** Manages system users, roles, and configurations.

## 3. Innovation Workflow Steps

### Step 1: Innovation Submission

1. Employee logs into the system.
2. Employee opens the innovation submission form.
3. Employee enters the innovation details.
4. Employee selects the relevant technology tower.
5. Employee submits the innovation idea.
6. The system stores the innovation details.
7. The submitted innovation is sent to the Tower Lead for review.
8. The innovation status is set to **Pending Review**.

### Step 2: Innovation Review

1. Tower Lead views submitted innovation ideas.
2. Tower Lead reviews and evaluates the innovation details.
3. The Tower Lead can:
   - **Approve:** Accept the innovation and allow it to proceed to assignment.
   - **Reject:** Reject the innovation.
   - **Request Modification:** Send the idea back to the employee for changes.
4. The system records the decision in Approval History and updates the innovation status.
5. If modifications are requested, the employee updates and resubmits the idea for review.

### Step 3: Innovation Assignment

1. After approval, the Tower Lead assigns the innovation to an employee or team.
2. The responsible employee or team is selected.
3. The target completion date is defined.
4. Assignment details are saved.
5. The assigned employee receives an assignment confirmation.
6. The innovation status is updated to **Assigned**.

### Step 4: Progress Tracking

1. The assigned employee views the innovation.
2. Employee updates progress and adds relevant comments.
3. The system records each progress update with its date and time.
4. Managers monitor status and progress.
5. The innovation status is updated to **In Progress** when work begins.

### Step 5: Automated Follow-up

| Day | Notification | Channel |
|---|---|---|
| Day 1 | Assignment Confirmation | WhatsApp |
| Day 3 | Progress Reminder | WhatsApp |
| Day 5 | Follow-up Reminder | Email |
| Day 8 | Progress Update Request | WhatsApp |
| Day 10 | Formal Reminder | Email |
| Day 12 | Personal Follow-up | Phone Call |
| Day 14 | Final Reminder | WhatsApp + Email |
| Day 15 | Deadline Notification | Manager Alert |
| Day 16 | Overdue Escalation | Employee + Manager |

Before sending each notification, the system checks:

1. Whether the innovation is already completed.
2. Whether progress has been updated.
3. Whether the deadline has been extended.
4. Whether a deadline extension request is pending.
5. Whether the assignment has changed.
6. Whether the same logical notification has already been recorded/sent.

If the innovation is completed, pending reminders and follow-up notifications must stop. Notification history is maintained to prevent duplicate sends.

### Step 6: Overdue Escalation

1. The system checks the target completion date.
2. If the target date has passed and the innovation is not completed, it is treated as overdue.
3. The overdue status is recorded.
4. An escalation is sent to the employee and manager according to the configured escalation rule.
5. Escalation details are recorded for review.

### Step 7: Innovation Completion Submission

1. Employee completes the assigned work.
2. Employee submits the completion update and supporting details.
3. The system records the completion submission.
4. The innovation is forwarded for final review.
5. The innovation status is set to **Pending Final Review**.

**Important:** Employee submission does not automatically mark the innovation as Completed.

### Step 8: Final Review

1. The authorized reviewer views the completion submission.
2. The reviewer verifies the submitted work.
3. If further changes are required, the reviewer requests rework and the employee resubmits the work.
4. If the work is approved, the reviewer records the decision and marks the innovation as **Completed**.
5. Once marked Completed, all pending reminders and follow-up notifications must stop.

**Note:** The project owner must confirm which role (Manager, Tower Lead, or another authorized role) has final completion-approval authority.

### Step 9: Management Reporting

Management uses dashboards and reports to monitor submissions, approvals, ongoing work, completed innovations, overdue activities, and performance.

## 4. Workflow Status

| Status | Description |
|---|---|
| Pending Review | Innovation has been submitted and is awaiting initial review. |
| Under Review | Tower Lead is actively reviewing the innovation. |
| Modification Requested | Changes are required from the employee before approval. |
| Approved | Innovation has passed initial review. |
| Rejected | Innovation has been rejected. |
| Assigned | Innovation has been assigned to an employee or team. |
| In Progress | Assigned work is underway. |
| Pending Final Review | Employee has submitted completed work for verification. |
| Rework Required | Reviewer has requested changes to the submitted completion. |
| Completed | Authorized reviewer has verified and approved the work. |
| Overdue | Target completion date has passed and the innovation is not completed. |

## 5. Workflow Rules

1. Every innovation must be submitted through the system.
2. Every submitted innovation must go through initial review.
3. Only approved innovations can proceed to assignment.
4. Every assignment must have a responsible employee; team assignment requires the agreed team-assignment design.
5. A target completion date must be defined for each assignment.
6. Employees must update progress.
7. Automated reminders must follow the approved schedule.
8. Duplicate notifications must be prevented.
9. Notifications must stop after completion approval.
10. Overdue activities must be escalated according to the configured rules.
11. Notification and escalation history must be maintained.
12. Employee completion submission must not automatically mark the innovation as Completed.
13. Completion must be approved by an authorized reviewer.
14. Deadline changes must only take effect after an authorized reviewer approves the extension request.

## 6. Expected Outcome

The workflow provides a structured process for managing innovation ideas from submission through review, assignment, progress tracking, follow-up, escalation, and verified completion.
