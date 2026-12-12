import smtplib
from datetime import date, timedelta
from email.message import EmailMessage
from sqlalchemy.orm import Session
from .config import SMTP_FROM, SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_USER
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
    utcnow,
)
from .serializers import next_code


def dispatch_email_if_configured(to_email: str, subject: str, body: str) -> tuple[bool, str | None]:
    if not SMTP_HOST:
        return False, None
    try:
        msg = EmailMessage()
        msg['Subject'] = subject
        msg['From'] = SMTP_FROM
        msg['To'] = to_email
        msg.set_content(body)
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=5) as server:
            if SMTP_USER and SMTP_PASSWORD:
                server.starttls()
                server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
        return True, f'smtp:{SMTP_HOST}'
    except Exception as exc:
        return False, str(exc)


def record_audit(
    db: Session,
    actor: EmployeeModel | None,
    action: str,
    entity_name: str,
    entity_id: str,
    details: str,
    ip_address: str | None = None,
) -> None:
    code = next_code(db, AuditLogModel, AuditLogModel.code, 'AUD')
    role_name = actor.role.role_name if actor and actor.role else 'System'
    db.add(
        AuditLogModel(
            code=code,
            actor_employee_id=actor.employee_id if actor else None,
            actor_name=actor.full_name if actor else 'System Scheduler',
            actor_role=role_name,
            action=action,
            entity_name=entity_name,
            entity_id=entity_id,
            details=details,
            ip_address=ip_address,
        )
    )


def run_reminder_engine(db: Session, actor: EmployeeModel | None = None) -> dict[str, int]:
    today = date.today()
    today_str = today.isoformat()
    generated_count = 0
    escalations_count = 0

    enabled_channels = {
        c.channel_name: bool(c.is_enabled)
        for c in db.query(ChannelConfigModel).all()
    }
    rules = (
        db.query(ReminderRuleModel)
        .filter(ReminderRuleModel.is_active.is_(True))
        .order_by(ReminderRuleModel.day_offset.asc())
        .all()
    )
    active_rules = [r for r in rules if enabled_channels.get(r.channel, True)]

    assignments = db.query(InnovationAssignmentModel).all()
    for a in assignments:
        inn = a.innovation
        if (
            not inn
            or inn.status in ('Completed', 'Rejected', 'Pending Final Review')
            or a.assignment_status in ('Completed', 'Pending Final Review', 'Cancelled')
        ):
            continue

        # Check pending or approved deadline extension
        pending_ext = (
            db.query(DeadlineExtensionRequestModel)
            .filter(
                DeadlineExtensionRequestModel.assignment_id == a.assignment_id,
                DeadlineExtensionRequestModel.request_status == 'Pending',
            )
            .first()
        )
        if a.deadline_extended or pending_ext:
            continue

        version = a.assignment_version or 1
        days_elapsed = (today - a.assigned_at).days
        days_overdue = (today - a.target_completion_date).days

        latest_update = (
            db.query(InnovationUpdateModel)
            .filter(InnovationUpdateModel.assignment_id == a.assignment_id)
            .order_by(InnovationUpdateModel.update_date.desc())
            .first()
        )
        latest_progress_date = latest_update.update_date if latest_update else None

        for rule in active_rules:
            day_off = rule.day_offset
            if day_off == 1:
                due = days_elapsed >= 0
            elif day_off == 15:
                due = days_overdue >= 0
            elif day_off == 16:
                due = days_overdue > 0
            else:
                due = day_off <= days_elapsed
            if not due:
                continue

            if day_off == 1 and days_elapsed == 0:
                send_date = today
            elif day_off >= 15 and days_elapsed < day_off:
                send_date = today
            else:
                send_date = a.assigned_at + timedelta(days=day_off)
            send_str = send_date.isoformat()

            if 1 < day_off <= 14:
                if a.progress >= 100:
                    continue
                if latest_progress_date and latest_progress_date >= send_date:
                    continue

            is_manager = rule.recipient_type == 'manager'
            recipient_id = a.assigned_by if is_manager else a.assigned_employee_id
            recipient_role = 'Innovation Manager' if is_manager else 'Employee'

            idem_key = f'{inn.code}-{a.code}-v{version}-day{day_off}-{rule.channel}-{recipient_id}'
            exists = (
                db.query(NotificationLogModel)
                .filter(NotificationLogModel.idempotency_key == idem_key)
                .first()
            )
            if exists:
                continue

            delivery_status = 'Pending' if send_str > today_str else ('Escalated' if days_overdue > 0 and day_off >= 15 else 'Sent')
            is_simulated = True
            provider_ref = None
            if rule.channel == 'Email' and delivery_status == 'Sent' and SMTP_HOST:
                rec = db.query(EmployeeModel).filter(EmployeeModel.employee_id == recipient_id).first()
                if rec:
                    ok, ref = dispatch_email_if_configured(
                        rec.email,
                        f'[AI ALIA] {rule.rule_name}: {inn.title}',
                        f'Reminder ({rule.rule_name}) for innovation {inn.code} - {inn.title}. Target date: {a.target_completion_date}.',
                    )
                    if ok:
                        is_simulated = False
                        provider_ref = ref

            ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
            db.add(
                NotificationLogModel(
                    code=ntf_code,
                    innovation_id=inn.innovation_id,
                    assignment_id=a.assignment_id,
                    assignment_version=version,
                    reminder_rule_id=rule.reminder_rule_id,
                    recipient_id=recipient_id,
                    recipient_role=recipient_role,
                    schedule_day=day_off,
                    notification_type=f'{rule.rule_name}{" (Simulated)" if is_simulated else ""}',
                    channel=rule.channel,
                    send_date=send_str,
                    sent_at=utcnow() if delivery_status in ('Sent', 'Escalated') else None,
                    delivery_status=delivery_status,
                    idempotency_key=idem_key,
                    provider_reference=provider_ref,
                    simulated=is_simulated,
                )
            )
            db.flush()
            generated_count += 1

        if days_overdue > 0:
            if a.assignment_status == 'In Progress':
                a.assignment_status = 'Overdue'
            if inn.status == 'In Progress':
                inn.status = 'Overdue'

            esc_exists = (
                db.query(EscalationLogModel)
                .filter(
                    EscalationLogModel.innovation_id == inn.innovation_id,
                    EscalationLogModel.assignment_id == a.assignment_id,
                    EscalationLogModel.assignment_version == version,
                )
                .first()
            )
            if not esc_exists:
                esc_code = next_code(db, EscalationLogModel, EscalationLogModel.code, 'ESC')
                db.add(
                    EscalationLogModel(
                        code=esc_code,
                        innovation_id=inn.innovation_id,
                        assignment_id=a.assignment_id,
                        assignment_version=version,
                        employee_id=a.assigned_employee_id,
                        manager_id=a.assigned_by,
                        days_overdue=days_overdue,
                        escalation_level='Day 16 Overdue Escalation',
                        escalation_message=(
                            f'Target completion date passed {days_overdue} day(s) ago with '
                            f'{a.progress}% progress. Automated overdue escalation triggered.'
                        ),
                        escalation_date=today_str,
                        status='Open',
                    )
                )
                db.flush()
                escalations_count += 1

    if generated_count or escalations_count:
        record_audit(
            db,
            actor,
            'REMINDER_SIMULATION',
            'Notification',
            'SCHEDULER',
            f'Generated {generated_count} reminder(s) and {escalations_count} escalation(s).',
        )
    db.commit()
    return {'generated': generated_count, 'escalations': escalations_count}
