from sqlalchemy.orm import Session
from .models import (
    AuditLogModel,
    ChannelConfigModel,
    DeadlineExtensionRequestModel,
    EmployeeModel,
    EscalationLogModel,
    InnovationAssignmentModel,
    InnovationModel,
    InnovationUpdateModel,
    NotificationLogModel,
    ReminderRuleModel,
    TowerModel,
)


def next_code(db: Session, model_cls, column_attr, prefix: str) -> str:
    rows = db.query(column_attr).all()
    max_num = 0
    for (code_val,) in rows:
        if isinstance(code_val, str) and code_val.startswith(f'{prefix}-'):
            suffix = code_val.split('-', 1)[1]
            if suffix.isdigit():
                max_num = max(max_num, int(suffix))
    return f'{prefix}-{max_num + 1:03d}'


def serialize_user(u: EmployeeModel) -> dict:
    return {
        'id': u.employee_code,
        'name': u.full_name,
        'email': u.email,
        'role': u.role.role_name if u.role else 'Employee',
        'tower': u.tower.tower_name if u.tower else '',
        'active': bool(u.is_active),
        'createdAt': u.created_at.isoformat(),
    }


def serialize_innovation(i: InnovationModel) -> dict:
    return {
        'id': i.code,
        'title': i.title,
        'description': i.description,
        'problemStatement': i.problem_statement,
        'proposedSolution': i.proposed_solution,
        'expectedBenefits': i.expected_benefits,
        'tower': i.tower.tower_name if i.tower else '',
        'priority': i.priority or 'Medium',
        'submittedById': i.submitter.employee_code if i.submitter else '',
        'submittedByName': i.submitter.full_name if i.submitter else '',
        'submissionDate': i.submission_date.isoformat(),
        'status': i.status,
        'approvalNote': i.approval_note,
        'reviewedById': i.reviewer.employee_code if i.reviewer else None,
        'reviewedByName': i.reviewer.full_name if i.reviewer else None,
        'reviewedDate': i.reviewed_date,
        'resubmittedDate': i.resubmitted_date,
        'completionSubmittedDate': i.completion_submitted_date,
        'completionApprovedByName': i.completion_approved_by_name,
        'completionApprovedDate': i.completion_approved_date,
    }


def serialize_assignment(a: InnovationAssignmentModel, db: Session) -> dict:
    latest_ext = (
        db.query(DeadlineExtensionRequestModel)
        .filter(DeadlineExtensionRequestModel.assignment_id == a.assignment_id)
        .order_by(DeadlineExtensionRequestModel.request_id.desc())
        .first()
    )
    return {
        'id': a.code,
        'innovationId': a.innovation.code if a.innovation else '',
        'assignedToId': a.assignee.employee_code if a.assignee else '',
        'assignedToName': a.assignee.full_name if a.assignee else '',
        'assignedById': a.assignor.employee_code if a.assignor else '',
        'assignedByName': a.assignor.full_name if a.assignor else '',
        'targetDate': a.target_completion_date.isoformat(),
        'originalTargetDate': (a.original_target_date or a.target_completion_date).isoformat(),
        'deadlineExtended': bool(a.deadline_extended),
        'extensionStatus': latest_ext.request_status if latest_ext else 'None',
        'requestedTargetDate': latest_ext.requested_deadline.isoformat() if latest_ext else None,
        'extensionReason': latest_ext.reason if latest_ext else None,
        'assignmentVersion': a.assignment_version,
        'notes': a.notes,
        'assignedDate': a.assigned_at.isoformat(),
        'progress': a.progress,
        'status': a.assignment_status,
    }


def serialize_progress(p: InnovationUpdateModel) -> dict:
    return {
        'id': p.code,
        'assignmentId': p.assignment.code if p.assignment else '',
        'innovationId': p.innovation.code if p.innovation else '',
        'updatedById': p.updater.employee_code if p.updater else '',
        'updatedByName': p.updater.full_name if p.updater else '',
        'date': p.update_date.isoformat(),
        'progress': p.progress_percentage,
        'status': p.status_snapshot,
        'comment': p.update_description,
    }


def serialize_notification(n: NotificationLogModel) -> dict:
    return {
        'id': n.code,
        'scheduleDay': n.schedule_day,
        'typeName': n.notification_type,
        'channel': n.channel,
        'innovationId': n.innovation.code if n.innovation else '',
        'innovationTitle': n.innovation.title if n.innovation else '',
        'assignmentId': n.assignment.code if n.assignment else None,
        'assignmentVersion': n.assignment_version,
        'recipientId': n.recipient.employee_code if n.recipient else '',
        'recipientName': n.recipient.full_name if n.recipient else '',
        'recipientRole': n.recipient_role,
        'date': n.send_date,
        'status': n.delivery_status,
        'simulated': bool(n.simulated),
    }


def serialize_escalation(e: EscalationLogModel) -> dict:
    return {
        'id': e.code,
        'innovationId': e.innovation.code if e.innovation else '',
        'innovationTitle': e.innovation.title if e.innovation else '',
        'assignmentId': e.assignment.code if e.assignment else None,
        'assignmentVersion': e.assignment_version,
        'employeeName': e.employee.full_name if e.employee else '',
        'managerName': e.manager.full_name if e.manager else '',
        'daysOverdue': e.days_overdue,
        'date': e.escalation_date,
        'reason': e.escalation_message,
    }


def serialize_audit(l: AuditLogModel) -> dict:
    return {
        'id': l.code,
        'timestamp': l.created_at.strftime('%Y-%m-%dT%H:%M:%S'),
        'actorId': f'U-{l.actor_employee_id:03d}' if l.actor_employee_id else 'SYSTEM',
        'actorName': l.actor_name,
        'actorRole': l.actor_role,
        'action': l.action,
        'entityType': l.entity_name,
        'entityId': l.entity_id,
        'details': l.details,
    }


def build_app_state(db: Session, current_user: EmployeeModel | None = None) -> dict:
    users = db.query(EmployeeModel).order_by(EmployeeModel.employee_id.asc()).all()
    innovations = db.query(InnovationModel).order_by(InnovationModel.innovation_id.desc()).all()
    assignments = db.query(InnovationAssignmentModel).order_by(InnovationAssignmentModel.assignment_id.desc()).all()
    progress_updates = db.query(InnovationUpdateModel).order_by(InnovationUpdateModel.update_id.desc()).all()

    notif_query = db.query(NotificationLogModel).order_by(NotificationLogModel.notification_id.desc())
    if current_user and current_user.role and current_user.role.role_name == 'Employee':
        notif_query = notif_query.filter(NotificationLogModel.recipient_id == current_user.employee_id)
    notifications = notif_query.all()

    esc_query = db.query(EscalationLogModel).order_by(EscalationLogModel.escalation_id.desc())
    if current_user and current_user.role and current_user.role.role_name == 'Employee':
        esc_query = esc_query.filter(EscalationLogModel.employee_id == current_user.employee_id)
    escalations = esc_query.all()

    towers = [
        t.tower_name
        for t in db.query(TowerModel).filter(TowerModel.is_active.is_(True)).order_by(TowerModel.tower_id.asc()).all()
    ]
    reminder_rules = [
        {
            'id': r.code,
            'day': r.day_offset,
            'name': r.rule_name,
            'channel': r.channel,
            'target': r.recipient_type,
            'enabled': bool(r.is_active),
        }
        for r in db.query(ReminderRuleModel).order_by(ReminderRuleModel.day_offset.asc(), ReminderRuleModel.reminder_rule_id.asc()).all()
    ]
    channels = {
        c.channel_name: bool(c.is_enabled)
        for c in db.query(ChannelConfigModel).all()
    }
    for ch in ('WhatsApp', 'Email', 'Phone Call', 'Manager Alert'):
        channels.setdefault(ch, True)

    audit_logs = []
    if not current_user or (current_user.role and current_user.role.role_name in ('Super Admin', 'Innovation Manager')):
        audit_logs = [
            serialize_audit(l)
            for l in db.query(AuditLogModel).order_by(AuditLogModel.audit_id.desc()).limit(200).all()
        ]

    return {
        'users': [serialize_user(u) for u in users],
        'innovations': [serialize_innovation(i) for i in innovations],
        'assignments': [serialize_assignment(a, db) for a in assignments],
        'progressUpdates': [serialize_progress(p) for p in progress_updates],
        'notifications': [serialize_notification(n) for n in notifications],
        'escalations': [serialize_escalation(e) for e in escalations],
        'towers': towers,
        'reminderConfig': reminder_rules,
        'channelConfig': channels,
        'auditLogs': audit_logs,
    }
