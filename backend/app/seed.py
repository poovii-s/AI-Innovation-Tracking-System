from datetime import date, timedelta
from sqlalchemy.orm import Session
from .models import (
    AuditLogModel,
    ChannelConfigModel,
    EmployeeModel,
    EscalationLogModel,
    InnovationAssignmentModel,
    InnovationModel,
    InnovationUpdateModel,
    NotificationLogModel,
    ReminderRuleModel,
    RoleModel,
    TowerModel,
)
from .security import hash_password

DEFAULT_ROLES = [
    ('Super Admin', 'Manages the complete application and system configuration'),
    ('Innovation Manager', 'Monitors innovation activities across all towers'),
    ('Tower Lead', 'Reviews and approves innovations within a tower'),
    ('Employee', 'Submits innovation ideas and updates progress'),
    ('Project Manager', 'Monitors assigned innovations and deadlines'),
    ('Management', 'Views overall innovation performance and reports'),
]

DEFAULT_TOWERS = [
    'Application Development',
    'Quality Assurance',
    'DevOps',
    'Data Engineering',
    'Infrastructure Management',
    'Cyber Security',
    'AI & Automation',
]

DEFAULT_REMINDER_RULES = [
    ('REM-01', 1, 'Assignment Confirmation', 'WhatsApp', 'employee'),
    ('REM-02', 3, 'Progress Reminder', 'WhatsApp', 'employee'),
    ('REM-03', 5, 'Follow-up Reminder', 'Email', 'employee'),
    ('REM-04', 8, 'Progress Update Request', 'WhatsApp', 'employee'),
    ('REM-05', 10, 'Formal Reminder', 'Email', 'employee'),
    ('REM-06', 12, 'Personal Follow-up', 'Phone Call', 'employee'),
    ('REM-07', 14, 'Final Reminder', 'WhatsApp', 'employee'),
    ('REM-08', 14, 'Final Reminder', 'Email', 'employee'),
    ('REM-09', 15, 'Deadline Notification', 'Manager Alert', 'manager'),
    ('REM-10', 16, 'Overdue Escalation', 'Manager Alert', 'employee'),
    ('REM-11', 16, 'Overdue Escalation', 'Manager Alert', 'manager'),
]

DEFAULT_CHANNELS = ['WhatsApp', 'Email', 'Phone Call', 'Manager Alert']


def days_ago(n: int) -> date:
    return date.today() - timedelta(days=n)


def days_from_now(n: int) -> date:
    return date.today() + timedelta(days=n)


def seed_database(db: Session, force: bool = False) -> None:
    if not force and db.query(EmployeeModel).count() > 0:
        return

    if force:
        for model in (
            AuditLogModel,
            EscalationLogModel,
            NotificationLogModel,
            InnovationUpdateModel,
            InnovationAssignmentModel,
            InnovationModel,
            EmployeeModel,
            ReminderRuleModel,
            ChannelConfigModel,
            TowerModel,
            RoleModel,
        ):
            db.query(model).delete()
        db.commit()

    roles_map: dict[str, RoleModel] = {}
    for role_name, desc in DEFAULT_ROLES:
        role = RoleModel(role_name=role_name, description=desc)
        db.add(role)
        roles_map[role_name] = role

    towers_map: dict[str, TowerModel] = {}
    for t_name in DEFAULT_TOWERS:
        tower = TowerModel(tower_name=t_name, description=f'{t_name} technology tower', is_active=True)
        db.add(tower)
        towers_map[t_name] = tower

    for code, day, name, channel, target in DEFAULT_REMINDER_RULES:
        db.add(
            ReminderRuleModel(
                code=code,
                rule_name=name,
                day_offset=day,
                channel=channel,
                recipient_type=target,
                is_active=True,
            )
        )

    for ch in DEFAULT_CHANNELS:
        db.add(ChannelConfigModel(channel_name=ch, is_enabled=True))

    db.flush()

    demo_pw_hash = hash_password('Password123')
    raw_users = [
        ('Sara Al-Rashid', 'admin@alia.com', 'Super Admin', 'AI & Automation'),
        ('Omar Haddad', 'manager@alia.com', 'Innovation Manager', 'Application Development'),
        ('Layla Nasser', 'lead@alia.com', 'Tower Lead', 'Application Development'),
        ('Yousef Karim', 'employee@alia.com', 'Employee', 'Application Development'),
        ('Mona Fathi', 'project@alia.com', 'Project Manager', 'DevOps'),
        ('Khalid Mansour', 'management@alia.com', 'Management', 'Cyber Security'),
        ('Rana Zaid', 'rana.zaid@alia.com', 'Employee', 'Data Engineering'),
        ('Tariq Saleh', 'lead2@alia.com', 'Tower Lead', 'Cyber Security'),
        ('Noura Aziz', 'noura.aziz@alia.com', 'Employee', 'Quality Assurance'),
        ('Faisal Othman', 'faisal.othman@alia.com', 'Employee', 'DevOps'),
    ]
    users_by_name: dict[str, EmployeeModel] = {}
    for idx, (name, email, role_name, tower_name) in enumerate(raw_users, start=1):
        emp = EmployeeModel(
            employee_code=f'U-{idx:03d}',
            full_name=name,
            email=email,
            password_hash=demo_pw_hash,
            role_id=roles_map[role_name].role_id,
            tower_id=towers_map[tower_name].tower_id,
            is_active=True,
            created_at=days_ago(120 - (idx - 1) * 5),
        )
        db.add(emp)
        users_by_name[name] = emp
    db.flush()

    raw_innovations = [
        ('AI-Powered Code Review Assistant', 'An LLM-based assistant that reviews pull requests automatically and suggests improvements before human review.', 'Manual code reviews take 2-3 days per PR, creating bottlenecks in release cycles and inconsistent review quality.', 'Integrate an AI assistant into the Git workflow that pre-screens PRs, flags issues, and drafts review comments.', 'Reduce review turnaround by 60%, improve code quality consistency, free senior engineers for complex work.', 'Application Development', 'Yousef Karim', 'In Progress', 45, 'High', None),
        ('Automated Regression Test Generator', 'Tool that analyzes application changes and auto-generates regression test cases with expected outcomes.', 'Regression suites are updated manually and often miss edge cases introduced by new features.', 'Machine learning model trained on historical defects that generates and prioritizes regression tests.', 'Catch 40% more edge-case defects, reduce test authoring effort by half.', 'Quality Assurance', 'Noura Aziz', 'Completed', 90, 'High', None),
        ('Zero-Downtime Blue-Green Deployment Pipeline', 'Standardized blue-green deployment template for all production services with automated rollback.', 'Deployment windows require maintenance downtime and rollbacks are slow and error-prone.', 'Container-based blue-green switching with health-check driven automated rollback scripts.', 'Eliminate deployment downtime, cut rollback time from hours to seconds.', 'DevOps', 'Faisal Othman', 'Overdue', 70, 'High', None),
        ('Data Quality Monitoring Dashboard', 'Real-time dashboard tracking completeness, freshness, and validity of critical data pipelines.', 'Downstream teams discover data issues from business users instead of proactive alerts.', 'Automated data profiling with anomaly detection and alert routing to pipeline owners.', 'Faster incident detection, higher trust in reporting, reduced manual data checks.', 'Data Engineering', 'Rana Zaid', 'Pending Approval', 4, 'Medium', None),
        ('Security Incident Response Chatbot', 'Conversational bot that guides first responders through incident playbooks and logs actions.', 'Security analysts follow playbooks manually under time pressure, causing missed steps.', 'Chatbot integrated with the SIEM that walks analysts through triage steps and records timeline.', 'Faster, more consistent incident response; complete audit trail.', 'Cyber Security', 'Tariq Saleh', 'Approved', 12, 'High', None),
        ('Self-Service Access Request Portal', 'Employees request system access through a guided portal with automated approvals routing.', 'Access requests arrive by email, get lost, and take two weeks to fulfill on average.', 'Portal with role-based request templates, manager approval workflow, and auto-provisioning hooks.', 'Cut access fulfillment time to 2 days; full request audit trail.', 'Infrastructure Management', 'Yousef Karim', 'Rejected', 30, 'Low', 'Scope overlaps with the existing IAM rollout planned this quarter. Please re-submit after the IAM go-live with a revised integration approach.'),
        ('Legacy Report Migrator Bot', 'Automated conversion of legacy Crystal Reports to modern Power BI dashboards.', '120+ legacy reports run on an unsupported platform; manual migration would take a year.', 'Parser that converts report definitions to Power BI datasets with validation report.', 'Migrate all reports in 3 months instead of 12; remove legacy platform risk.', 'Application Development', 'Rana Zaid', 'In Progress', 55, 'Medium', None),
        ('Predictive Incidents from Log Patterns', 'ML service that scans logs for known failure precursors and predicts incidents before impact.', 'Incidents are reacted to after users are affected; logs already contain early warning signals.', 'Pattern mining on historical incidents, real-time scoring service with alerting.', 'Predict 30% of production incidents; reduce MTTR.', 'AI & Automation', 'Noura Aziz', 'Modifications Requested', 20, 'Medium', 'Promising idea. Please clarify the model retraining strategy and add an estimated false-positive rate before resubmitting.'),
        ('Infrastructure Drift Detection Agent', 'Agent comparing live infrastructure against declared configuration and raising drift alerts.', 'Manual changes on servers cause configuration drift leading to unpredictable failures.', 'Scheduled reconciliation jobs with drift report and remediation suggestions.', 'Consistent environments, fewer config-related incidents.', 'Infrastructure Management', 'Faisal Othman', 'Pending Approval', 2, 'Low', None),
        ('Automated Release Notes Generator', 'Generates customer-facing release notes from commit history and ticket metadata.', 'Release notes are compiled manually and are frequently incomplete or delayed.', 'Pipeline that aggregates merged PRs, maps them to tickets, and drafts notes for review.', 'Save 6 hours per release; consistent customer communication.', 'Application Development', 'Yousef Karim', 'Completed', 130, 'Medium', None),
        ('API Response Caching Layer', 'Smart caching middleware that reduces load on core APIs during peak hours.', 'Core APIs slow down during month-end peaks; repeated identical queries waste resources.', 'Redis-backed cache with smart invalidation based on entity change events.', '70% reduction in peak-time DB load; faster page loads.', 'Application Development', 'Rana Zaid', 'In Progress', 25, 'High', None),
        ('Phishing Simulation Platform', 'Internal platform to run phishing awareness simulations and track user resilience.', 'Security awareness training lacks measurable outcomes; phishing click rates remain high.', 'Campaign builder, simulated phishing emails, and per-department reporting dashboards.', 'Measurable improvement in phishing resilience; targeted training.', 'Cyber Security', 'Tariq Saleh', 'Submitted', 1, 'Medium', None),
    ]

    innovations_by_code: dict[str, InnovationModel] = {}
    for idx, (t, d, p, s, b, tower_name, by, status_val, days_val, prio, note) in enumerate(raw_innovations, start=1):
        code = f'INN-{idx:03d}'
        inn = InnovationModel(
            code=code,
            title=t,
            description=d,
            problem_statement=p,
            proposed_solution=s,
            expected_benefits=b,
            priority=prio,
            submitted_by=users_by_name[by].employee_id,
            tower_id=towers_map[tower_name].tower_id,
            status=status_val,
            submission_date=days_ago(days_val),
            approval_note=note,
        )
        db.add(inn)
        innovations_by_code[code] = inn
    db.flush()

    raw_assignments = [
        ('INN-001', 'Yousef Karim', 'Layla Nasser', 21, 65, 'In Progress', 'Start with the PR pre-screen prototype. Coordinate with the platform team for Git integration.', 30),
        ('INN-002', 'Noura Aziz', 'Layla Nasser', -5, 100, 'Completed', 'Pilot on the billing module first, then expand coverage.', 75),
        ('INN-003', 'Faisal Othman', 'Omar Haddad', -10, 45, 'Overdue', 'Use the standard container platform. Rollback drills are mandatory before go-live.', 60),
        ('INN-007', 'Rana Zaid', 'Layla Nasser', 40, 35, 'In Progress', 'Begin with the top 10 most-used reports.', 40),
        ('INN-011', 'Rana Zaid', 'Omar Haddad', 15, 20, 'In Progress', 'Coordinate invalidation design with the API platform team.', 20),
    ]

    assignments_by_code: dict[str, InnovationAssignmentModel] = {}
    for idx, (inn_code, to_name, by_name, target_off, prog, st, notes_txt, assigned_off) in enumerate(raw_assignments, start=1):
        code = f'ASG-{idx:03d}'
        t_date = days_from_now(target_off)
        asg = InnovationAssignmentModel(
            code=code,
            innovation_id=innovations_by_code[inn_code].innovation_id,
            assigned_employee_id=users_by_name[to_name].employee_id,
            assigned_by=users_by_name[by_name].employee_id,
            assigned_at=days_ago(assigned_off),
            target_completion_date=t_date,
            original_target_date=t_date,
            deadline_extended=False,
            assignment_version=1,
            progress=prog,
            notes=notes_txt,
            assignment_status=st,
        )
        db.add(asg)
        assignments_by_code[code] = asg
    db.flush()

    raw_progress = [
        ('ASG-001', 30, 'In Progress', 'Completed the analysis of review workflows and selected the LLM provider. Draft architecture reviewed with the team.', 20),
        ('ASG-001', 50, 'In Progress', 'Pre-screening prototype works on sample PRs. Working on integration with the CI pipeline.', 10),
        ('ASG-001', 65, 'In Progress', 'CI integration is live in the dev environment. Now tuning prompt quality for review comments.', 3),
        ('ASG-002', 60, 'In Progress', 'Generated first batch of regression tests for billing. Validation against known defects in progress.', 30),
        ('ASG-002', 85, 'In Progress', 'Test generation validated on billing module. Expanding to payments and preparing documentation.', 14),
        ('ASG-002', 100, 'Completed', 'Pilot complete. 212 regression cases generated with 94% precision. Handover documentation submitted for review.', 7),
        ('ASG-003', 25, 'In Progress', 'Blue-green template created for a sample service. Health-check configuration still needs work.', 40),
        ('ASG-003', 45, 'In Progress', 'Rollback scripts drafted. Blocked on permissions for the production load balancer.', 12),
        ('ASG-004', 20, 'In Progress', 'Reported the top 10 legacy reports and mapped their data sources.', 25),
        ('ASG-005', 20, 'In Progress', 'Cache key design agreed. Starting with the customer API endpoints.', 8),
    ]
    for idx, (asg_code, prog, st, comment, day_off) in enumerate(raw_progress, start=1):
        asg = assignments_by_code[asg_code]
        db.add(
            InnovationUpdateModel(
                code=f'PRG-{idx:03d}',
                assignment_id=asg.assignment_id,
                innovation_id=asg.innovation_id,
                updated_by=asg.assigned_employee_id,
                progress_percentage=prog,
                status_snapshot=st,
                update_description=comment,
                update_date=days_ago(day_off),
            )
        )

    today_str = date.today().isoformat()
    ntf_idx = 0
    for asg_code in ('ASG-001', 'ASG-003', 'ASG-004', 'ASG-005'):
        asg = assignments_by_code[asg_code]
        inn = db.query(InnovationModel).filter(InnovationModel.innovation_id == asg.innovation_id).first()
        if not inn:
            continue
        is_overdue = asg.assignment_status == 'Overdue' or inn.status == 'Overdue'
        for _, day_off, name, channel, target in DEFAULT_REMINDER_RULES:
            if day_off >= 15 and not is_overdue:
                continue
            ntf_idx += 1
            send_str = (asg.assigned_at + timedelta(days=day_off)).isoformat()
            future = send_str > today_str
            is_emp = target == 'employee'
            rec_id = asg.assigned_employee_id if is_emp else asg.assigned_by
            rec_role = 'Employee' if is_emp else 'Innovation Manager'
            st_val = 'Pending' if future else ('Escalated' if is_overdue and day_off >= 15 else 'Sent')
            db.add(
                NotificationLogModel(
                    code=f'NTF-{ntf_idx:03d}',
                    innovation_id=inn.innovation_id,
                    assignment_id=asg.assignment_id,
                    assignment_version=1,
                    recipient_id=rec_id,
                    recipient_role=rec_role,
                    schedule_day=day_off,
                    notification_type=f'{name} (Simulated)',
                    channel=channel,
                    send_date=send_str,
                    delivery_status=st_val,
                    idempotency_key=f'{inn.code}-{asg.code}-v1-day{day_off}-{channel}-{rec_id}',
                    simulated=True,
                )
            )

    db.add(
        EscalationLogModel(
            code='ESC-001',
            innovation_id=innovations_by_code['INN-003'].innovation_id,
            assignment_id=assignments_by_code['ASG-003'].assignment_id,
            assignment_version=1,
            employee_id=users_by_name['Faisal Othman'].employee_id,
            manager_id=users_by_name['Omar Haddad'].employee_id,
            days_overdue=10,
            escalation_level='Day 16 Overdue Escalation',
            escalation_message='Target completion date passed 10 days ago. Blocked on production load balancer permissions for 12 days with no progress updates.',
            escalation_date=days_ago(1).isoformat(),
            status='Open',
        )
    )
    db.add(
        EscalationLogModel(
            code='ESC-002',
            innovation_id=innovations_by_code['INN-001'].innovation_id,
            assignment_id=assignments_by_code['ASG-001'].assignment_id,
            assignment_version=1,
            employee_id=users_by_name['Yousef Karim'].employee_id,
            manager_id=users_by_name['Omar Haddad'].employee_id,
            days_overdue=2,
            escalation_level='Deadline Risk Alert',
            escalation_message='Target completion date approaching within 21 days while progress has been below 10% for 2 weeks.',
            escalation_date=days_ago(1).isoformat(),
            status='Open',
        )
    )

    db.add(
        AuditLogModel(
            code='AUD-001',
            actor_employee_id=users_by_name['Yousef Karim'].employee_id,
            actor_name='Yousef Karim',
            actor_role='Employee',
            action='INNOVATION_SUBMITTED',
            entity_name='Innovation',
            entity_id='INN-001',
            details='Submitted "AI-Powered Code Review Assistant" under Application Development.',
        )
    )
    db.add(
        AuditLogModel(
            code='AUD-002',
            actor_employee_id=users_by_name['Layla Nasser'].employee_id,
            actor_name='Layla Nasser',
            actor_role='Tower Lead',
            action='ASSIGNMENT_CREATED',
            entity_name='Assignment',
            entity_id='ASG-001',
            details='Assigned INN-001 to Yousef Karim.',
        )
    )
    db.add(
        AuditLogModel(
            code='AUD-003',
            actor_employee_id=users_by_name['Omar Haddad'].employee_id,
            actor_name='Omar Haddad',
            actor_role='Innovation Manager',
            action='OVERDUE_ESCALATION',
            entity_name='Notification',
            entity_id='ESC-001',
            details='Escalated overdue innovation INN-003 (Zero-Downtime Blue-Green Deployment Pipeline).',
        )
    )
    db.commit()
