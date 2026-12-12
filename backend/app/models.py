from datetime import date, datetime, timezone
from sqlalchemy import BigInteger, Boolean, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class RoleModel(Base):
    __tablename__ = 'Roles'

    role_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    role_name: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(300), nullable=True)

    employees: Mapped[list['EmployeeModel']] = relationship(back_populates='role')


class TowerModel(Base):
    __tablename__ = 'Towers'

    tower_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    tower_name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class EmployeeModel(Base):
    __tablename__ = 'Employees'

    employee_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    employee_code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(254), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role_id: Mapped[int] = mapped_column(ForeignKey('Roles.role_id'), nullable=False)
    tower_id: Mapped[int | None] = mapped_column(ForeignKey('Towers.tower_id'), nullable=True)
    phone_number: Mapped[str | None] = mapped_column(String(25), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    role: Mapped[RoleModel] = relationship(back_populates='employees', lazy='joined')
    tower: Mapped[TowerModel | None] = relationship(lazy='joined')


class InnovationModel(Base):
    __tablename__ = 'Innovations'

    innovation_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    problem_statement: Mapped[str] = mapped_column(Text, nullable=False)
    proposed_solution: Mapped[str] = mapped_column(Text, nullable=False)
    expected_benefits: Mapped[str] = mapped_column(Text, nullable=False)
    priority: Mapped[str] = mapped_column(String(20), default='Medium', nullable=False)
    submitted_by: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    tower_id: Mapped[int] = mapped_column(ForeignKey('Towers.tower_id'), nullable=False)
    status: Mapped[str] = mapped_column(String(40), default='Pending Approval', nullable=False)
    submission_date: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
    approval_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    reviewed_by_id: Mapped[int | None] = mapped_column(ForeignKey('Employees.employee_id'), nullable=True)
    reviewed_date: Mapped[str | None] = mapped_column(String(20), nullable=True)
    resubmitted_date: Mapped[str | None] = mapped_column(String(20), nullable=True)
    completion_submitted_date: Mapped[str | None] = mapped_column(String(20), nullable=True)
    completion_approved_by_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    completion_approved_date: Mapped[str | None] = mapped_column(String(20), nullable=True)
    submitted_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    submitter: Mapped[EmployeeModel] = relationship(foreign_keys=[submitted_by], lazy='joined')
    reviewer: Mapped[EmployeeModel | None] = relationship(foreign_keys=[reviewed_by_id], lazy='joined')
    tower: Mapped[TowerModel] = relationship(lazy='joined')


class InnovationAssignmentModel(Base):
    __tablename__ = 'Innovation_Assignments'

    assignment_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    innovation_id: Mapped[int] = mapped_column(ForeignKey('Innovations.innovation_id'), nullable=False)
    assigned_employee_id: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    assigned_by: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    assigned_at: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
    target_completion_date: Mapped[date] = mapped_column(Date, nullable=False)
    original_target_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    deadline_extended: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    assignment_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    progress: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    notes: Mapped[str] = mapped_column(Text, default='', nullable=False)
    assignment_status: Mapped[str] = mapped_column(String(40), default='In Progress', nullable=False)

    innovation: Mapped[InnovationModel] = relationship(lazy='joined')
    assignee: Mapped[EmployeeModel] = relationship(foreign_keys=[assigned_employee_id], lazy='joined')
    assignor: Mapped[EmployeeModel] = relationship(foreign_keys=[assigned_by], lazy='joined')


class InnovationUpdateModel(Base):
    __tablename__ = 'Innovation_Updates'

    update_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    assignment_id: Mapped[int] = mapped_column(ForeignKey('Innovation_Assignments.assignment_id'), nullable=False)
    innovation_id: Mapped[int] = mapped_column(ForeignKey('Innovations.innovation_id'), nullable=False)
    updated_by: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    progress_percentage: Mapped[int] = mapped_column(Integer, nullable=False)
    status_snapshot: Mapped[str] = mapped_column(String(40), nullable=False)
    update_description: Mapped[str] = mapped_column(Text, nullable=False)
    update_date: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)

    assignment: Mapped[InnovationAssignmentModel] = relationship(lazy='joined')
    innovation: Mapped[InnovationModel] = relationship(lazy='joined')
    updater: Mapped[EmployeeModel] = relationship(lazy='joined')


class ApprovalHistoryModel(Base):
    __tablename__ = 'Approval_History'

    approval_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    innovation_id: Mapped[int] = mapped_column(ForeignKey('Innovations.innovation_id'), nullable=False)
    reviewed_by: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    decision: Mapped[str] = mapped_column(String(40), nullable=False)
    comments: Mapped[str | None] = mapped_column(Text, nullable=True)
    reviewed_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)


class DeadlineExtensionRequestModel(Base):
    __tablename__ = 'Deadline_Extension_Requests'

    request_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    assignment_id: Mapped[int] = mapped_column(ForeignKey('Innovation_Assignments.assignment_id'), nullable=False)
    requested_by: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    current_deadline: Mapped[date] = mapped_column(Date, nullable=False)
    requested_deadline: Mapped[date] = mapped_column(Date, nullable=False)
    reason: Mapped[str] = mapped_column(String(1000), nullable=False)
    request_status: Mapped[str] = mapped_column(String(20), default='Pending', nullable=False)
    reviewed_by: Mapped[int | None] = mapped_column(ForeignKey('Employees.employee_id'), nullable=True)
    review_comments: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    requested_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class ReminderRuleModel(Base):
    __tablename__ = 'Reminder_Rules'

    reminder_rule_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    rule_name: Mapped[str] = mapped_column(String(100), nullable=False)
    day_offset: Mapped[int] = mapped_column(Integer, nullable=False)
    channel: Mapped[str] = mapped_column(String(30), nullable=False)
    recipient_type: Mapped[str] = mapped_column(String(30), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class ChannelConfigModel(Base):
    __tablename__ = 'Channel_Config'

    channel_name: Mapped[str] = mapped_column(String(30), primary_key=True)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class NotificationLogModel(Base):
    __tablename__ = 'Notification_Logs'

    notification_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    innovation_id: Mapped[int] = mapped_column(ForeignKey('Innovations.innovation_id'), nullable=False)
    assignment_id: Mapped[int | None] = mapped_column(ForeignKey('Innovation_Assignments.assignment_id'), nullable=True)
    assignment_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    reminder_rule_id: Mapped[int | None] = mapped_column(ForeignKey('Reminder_Rules.reminder_rule_id'), nullable=True)
    recipient_id: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    recipient_role: Mapped[str] = mapped_column(String(40), default='Employee', nullable=False)
    schedule_day: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    notification_type: Mapped[str] = mapped_column(String(120), nullable=False)
    channel: Mapped[str] = mapped_column(String(30), nullable=False)
    send_date: Mapped[str] = mapped_column(String(20), nullable=False)
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    sent_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    delivery_status: Mapped[str] = mapped_column(String(30), default='Sent', nullable=False)
    attempt_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    idempotency_key: Mapped[str | None] = mapped_column(String(200), unique=True, nullable=True)
    provider_reference: Mapped[str | None] = mapped_column(String(200), nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    simulated: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    innovation: Mapped[InnovationModel] = relationship(lazy='joined')
    assignment: Mapped[InnovationAssignmentModel | None] = relationship(lazy='joined')
    recipient: Mapped[EmployeeModel] = relationship(lazy='joined')


class EscalationLogModel(Base):
    __tablename__ = 'Escalation_Logs'

    escalation_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    innovation_id: Mapped[int] = mapped_column(ForeignKey('Innovations.innovation_id'), nullable=False)
    assignment_id: Mapped[int | None] = mapped_column(ForeignKey('Innovation_Assignments.assignment_id'), nullable=True)
    assignment_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    employee_id: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    manager_id: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    days_overdue: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    escalation_level: Mapped[str] = mapped_column(String(40), default='Day 16 Escalation', nullable=False)
    escalation_message: Mapped[str] = mapped_column(Text, nullable=False)
    escalation_date: Mapped[str] = mapped_column(String(20), nullable=False)
    escalated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default='Open', nullable=False)

    innovation: Mapped[InnovationModel] = relationship(lazy='joined')
    assignment: Mapped[InnovationAssignmentModel | None] = relationship(lazy='joined')
    employee: Mapped[EmployeeModel] = relationship(foreign_keys=[employee_id], lazy='joined')
    manager: Mapped[EmployeeModel] = relationship(foreign_keys=[manager_id], lazy='joined')


class AttachmentModel(Base):
    __tablename__ = 'Attachments'

    attachment_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    innovation_id: Mapped[int] = mapped_column(ForeignKey('Innovations.innovation_id'), nullable=False)
    uploaded_by: Mapped[int] = mapped_column(ForeignKey('Employees.employee_id'), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    storage_path: Mapped[str] = mapped_column(String(500), nullable=False)
    content_type: Mapped[str | None] = mapped_column(String(150), nullable=True)
    file_size_bytes: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)


class AuditLogModel(Base):
    __tablename__ = 'Audit_Logs'

    audit_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    actor_employee_id: Mapped[int | None] = mapped_column(ForeignKey('Employees.employee_id'), nullable=True)
    actor_name: Mapped[str] = mapped_column(String(150), nullable=False)
    actor_role: Mapped[str] = mapped_column(String(60), nullable=False)
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    entity_name: Mapped[str] = mapped_column(String(100), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(100), nullable=False)
    details: Mapped[str] = mapped_column(Text, nullable=False)
    ip_address: Mapped[str | None] = mapped_column(String(45), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
