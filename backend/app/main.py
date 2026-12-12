from contextlib import asynccontextmanager
from datetime import date
from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .config import SCHEDULER_INTERVAL_SECONDS
from .database import Base, SessionLocal, engine, get_db
from .models import (
    ApprovalHistoryModel,
    AuditLogModel,
    ChannelConfigModel,
    DeadlineExtensionRequestModel,
    EmployeeModel,
    InnovationAssignmentModel,
    InnovationModel,
    InnovationUpdateModel,
    NotificationLogModel,
    ReminderRuleModel,
    RoleModel,
    TowerModel,
    utcnow,
)
from .scheduler import record_audit, run_reminder_engine
from .schemas import (
    AssignmentCreate,
    CompletionReviewRequest,
    ExtensionRequestCreate,
    ExtensionReviewRequest,
    InnovationCreate,
    InnovationResubmit,
    InnovationReviewRequest,
    LoginRequest,
    ProgressCreate,
    ReassignRequest,
    ReminderRuleUpdate,
    TowerCreate,
    UserCreate,
    UserUpdate,
)
from .security import create_access_token, get_current_user, hash_password, require_roles, verify_password
from .seed import DEFAULT_CHANNELS, DEFAULT_REMINDER_RULES, seed_database
from .serializers import (
    build_app_state,
    next_code,
    serialize_assignment,
    serialize_audit,
    serialize_innovation,
    serialize_user,
)


def _scheduled_job() -> None:
    db = SessionLocal()
    try:
        run_reminder_engine(db, actor=None)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db, force=False)
    finally:
        db.close()

    scheduler = BackgroundScheduler()
    scheduler.add_job(_scheduled_job, 'interval', seconds=SCHEDULER_INTERVAL_SECONDS, id='alia_reminder_job', replace_existing=True)
    scheduler.start()
    try:
        yield
    finally:
        scheduler.shutdown(wait=False)


app = FastAPI(
    title='AI ALIA – Innovation Tracking & Automated Follow-up API',
    version='1.0.0',
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173', 'http://127.0.0.1:4173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


def _role_of(user: EmployeeModel) -> str:
    return user.role.role_name if user.role else 'Employee'


def _parse_ymd(val: str | None, fallback: date | None = None) -> date:
    if not val:
        if fallback is not None:
            return fallback
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Valid YYYY-MM-DD date is required.')
    try:
        return date.fromisoformat(val)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Invalid date format. Use YYYY-MM-DD.') from exc


@app.get('/api/v1/health')
def health():
    return {'status': 'ok', 'service': 'AI ALIA FastAPI Backend'}


@app.post('/api/v1/auth/login')
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    user = db.query(EmployeeModel).filter(EmployeeModel.email.ilike(payload.email.strip())).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='No account found with this email address.')
    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Incorrect password.')
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='This account has been deactivated. Contact the Super Admin.',
        )
    role_name = _role_of(user)
    token = create_access_token(user.employee_id, role_name)
    record_audit(
        db,
        user,
        'USER_LOGIN',
        'Auth',
        user.employee_code,
        f'{user.full_name} signed in as {role_name}.',
        request.client.host if request.client else None,
    )
    db.commit()
    return {
        'access_token': token,
        'token_type': 'bearer',
        'user': serialize_user(user),
    }


@app.get('/api/v1/auth/me')
def get_me(current_user: EmployeeModel = Depends(get_current_user)):
    return {'user': serialize_user(current_user)}


@app.post('/api/v1/auth/logout')
def logout(current_user: EmployeeModel = Depends(get_current_user), db: Session = Depends(get_db)):
    record_audit(db, current_user, 'USER_LOGOUT', 'Auth', current_user.employee_code, f'{current_user.full_name} signed out.')
    db.commit()
    return {'success': True}


@app.get('/api/v1/state')
def get_state(current_user: EmployeeModel = Depends(get_current_user), db: Session = Depends(get_db)):
    return build_app_state(db, current_user=current_user)


@app.post('/api/v1/demo/reset')
def reset_demo(current_user: EmployeeModel = Depends(get_current_user), db: Session = Depends(get_db)):
    seed_database(db, force=True)
    reloaded = db.query(EmployeeModel).filter(EmployeeModel.email == current_user.email).first()
    if reloaded:
        record_audit(db, reloaded, 'DEMO_DATA_RESET', 'Settings', 'SYSTEM', 'Reset demo database to initial seed.')
        db.commit()
    return build_app_state(db, current_user=reloaded)


@app.get('/api/v1/innovations')
def list_innovations(current_user: EmployeeModel = Depends(get_current_user), db: Session = Depends(get_db)):
    return build_app_state(db, current_user=current_user)['innovations']


@app.post('/api/v1/innovations', status_code=status.HTTP_201_CREATED)
def create_innovation(
    payload: InnovationCreate,
    current_user: EmployeeModel = Depends(require_roles('Employee', 'Tower Lead', 'Super Admin')),
    db: Session = Depends(get_db),
):
    tower = db.query(TowerModel).filter(TowerModel.tower_name == payload.tower, TowerModel.is_active.is_(True)).first()
    if not tower:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid technology tower.')

    sub_date = _parse_ymd(payload.submissionDate, fallback=date.today())
    code = next_code(db, InnovationModel, InnovationModel.code, 'INN')
    inn = InnovationModel(
        code=code,
        title=payload.title.strip(),
        description=payload.description.strip(),
        problem_statement=payload.problemStatement.strip(),
        proposed_solution=payload.proposedSolution.strip(),
        expected_benefits=payload.expectedBenefits.strip(),
        priority=payload.priority,
        submitted_by=current_user.employee_id,
        tower_id=tower.tower_id,
        status='Pending Approval',
        submission_date=sub_date,
    )
    db.add(inn)
    db.flush()

    ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
    db.add(
        NotificationLogModel(
            code=ntf_code,
            innovation_id=inn.innovation_id,
            recipient_id=current_user.employee_id,
            recipient_role='Employee',
            schedule_day=0,
            notification_type='Submission Acknowledgement (Simulated)',
            channel='Email',
            send_date=date.today().isoformat(),
            delivery_status='Sent',
            simulated=True,
        )
    )
    record_audit(
        db,
        current_user,
        'INNOVATION_SUBMITTED',
        'Innovation',
        code,
        f'Submitted "{inn.title}" ({tower.tower_name}, Priority: {inn.priority}).',
    )
    db.commit()
    db.refresh(inn)
    return {'innovation': serialize_innovation(inn), 'state': build_app_state(db, current_user)}


@app.put('/api/v1/innovations/{inn_code}/resubmit')
def resubmit_innovation(
    inn_code: str,
    payload: InnovationResubmit,
    current_user: EmployeeModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    inn = db.query(InnovationModel).filter(InnovationModel.code == inn_code).first()
    if not inn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Innovation not found.')
    if inn.status != 'Modifications Requested':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Only innovations with requested modifications can be resubmitted.')
    if inn.submitted_by != current_user.employee_id and _role_of(current_user) != 'Super Admin':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Only the original submitter or Super Admin can resubmit.')

    tower = db.query(TowerModel).filter(TowerModel.tower_name == payload.tower, TowerModel.is_active.is_(True)).first()
    if not tower:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid technology tower.')

    inn.title = payload.title.strip()
    inn.description = payload.description.strip()
    inn.problem_statement = payload.problemStatement.strip()
    inn.proposed_solution = payload.proposedSolution.strip()
    inn.expected_benefits = payload.expectedBenefits.strip()
    inn.tower_id = tower.tower_id
    inn.priority = payload.priority
    inn.status = 'Pending Approval'
    inn.resubmitted_date = date.today().isoformat()
    inn.updated_at = utcnow()

    ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
    db.add(
        NotificationLogModel(
            code=ntf_code,
            innovation_id=inn.innovation_id,
            recipient_id=inn.submitted_by,
            recipient_role='Employee',
            schedule_day=0,
            notification_type='Modified Innovation Resubmitted (Simulated)',
            channel='Email',
            send_date=date.today().isoformat(),
            delivery_status='Sent',
            simulated=True,
        )
    )
    record_audit(db, current_user, 'INNOVATION_RESUBMITTED', 'Innovation', inn.code, f'Resubmitted "{inn.title}" for approval.')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/approvals/{inn_code}')
def review_innovation(
    inn_code: str,
    payload: InnovationReviewRequest,
    current_user: EmployeeModel = Depends(require_roles('Tower Lead', 'Super Admin')),
    db: Session = Depends(get_db),
):
    inn = db.query(InnovationModel).filter(InnovationModel.code == inn_code).first()
    if not inn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Innovation not found.')
    if inn.status not in ('Pending Approval', 'Submitted'):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='This innovation is not awaiting initial approval.')
    if payload.action != 'approve' and len(payload.note.strip()) < 10:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Please provide a clear review note (at least 10 characters).')

    status_map = {
        'approve': 'Approved',
        'reject': 'Rejected',
        'modify': 'Modifications Requested',
    }
    decision_map = {
        'approve': 'Approved',
        'reject': 'Rejected',
        'modify': 'Modification Requested',
    }
    ntf_name_map = {
        'approve': 'Approval Confirmation (Simulated)',
        'reject': 'Rejection Notice (Simulated)',
        'modify': 'Modification Request (Simulated)',
    }

    next_status = status_map[payload.action]
    inn.status = next_status
    inn.approval_note = payload.note.strip()
    inn.reviewed_by_id = current_user.employee_id
    inn.reviewed_date = date.today().isoformat()
    inn.updated_at = utcnow()

    db.add(
        ApprovalHistoryModel(
            innovation_id=inn.innovation_id,
            reviewed_by=current_user.employee_id,
            decision=decision_map[payload.action],
            comments=payload.note.strip(),
        )
    )
    ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
    db.add(
        NotificationLogModel(
            code=ntf_code,
            innovation_id=inn.innovation_id,
            recipient_id=inn.submitted_by,
            recipient_role='Employee',
            schedule_day=0,
            notification_type=ntf_name_map[payload.action],
            channel='Email',
            send_date=date.today().isoformat(),
            delivery_status='Sent',
            simulated=True,
        )
    )
    record_audit(db, current_user, f'INNOVATION_{payload.action.upper()}', 'Innovation', inn.code, f'{next_status} "{inn.title}".')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/assignments', status_code=status.HTTP_201_CREATED)
def create_assignment(
    payload: AssignmentCreate,
    current_user: EmployeeModel = Depends(require_roles('Super Admin', 'Tower Lead', 'Innovation Manager')),
    db: Session = Depends(get_db),
):
    inn = db.query(InnovationModel).filter(InnovationModel.code == payload.innovationId).first()
    if not inn:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Selected innovation does not exist.')
    dup = (
        db.query(InnovationAssignmentModel)
        .filter(
            InnovationAssignmentModel.innovation_id == inn.innovation_id,
            InnovationAssignmentModel.assignment_status != 'Completed',
        )
        .first()
    )
    if dup:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='This innovation already has an active assignment.')
    if inn.status != 'Approved':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Only Approved innovations can be assigned.')

    assignee = db.query(EmployeeModel).filter(EmployeeModel.employee_code == payload.assignedToId, EmployeeModel.is_active.is_(True)).first()
    if not assignee:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Assigned employee must be an active user.')

    target_date = _parse_ymd(payload.targetDate)
    if target_date < date.today():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Target completion date must be today or in the future.')

    assigned_date = _parse_ymd(payload.assignedDate, fallback=date.today())
    asg_code = next_code(db, InnovationAssignmentModel, InnovationAssignmentModel.code, 'ASG')
    asg = InnovationAssignmentModel(
        code=asg_code,
        innovation_id=inn.innovation_id,
        assigned_employee_id=assignee.employee_id,
        assigned_by=current_user.employee_id,
        assigned_at=assigned_date,
        target_completion_date=target_date,
        original_target_date=target_date,
        deadline_extended=False,
        assignment_version=1,
        progress=0,
        notes=payload.notes.strip(),
        assignment_status='In Progress',
    )
    inn.status = 'In Progress'
    inn.updated_at = utcnow()
    db.add(asg)
    db.flush()

    record_audit(db, current_user, 'ASSIGNMENT_CREATED', 'Assignment', asg_code, f'Assigned {inn.code} to {assignee.full_name} (target {target_date}).')
    db.commit()
    db.refresh(asg)
    return {'assignment': serialize_assignment(asg, db), 'state': build_app_state(db, current_user)}


@app.put('/api/v1/assignments/{asg_code}/reassign')
def reassign_task(
    asg_code: str,
    payload: ReassignRequest,
    current_user: EmployeeModel = Depends(require_roles('Super Admin', 'Tower Lead', 'Innovation Manager')),
    db: Session = Depends(get_db),
):
    asg = db.query(InnovationAssignmentModel).filter(InnovationAssignmentModel.code == asg_code).first()
    if not asg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Assignment not found.')
    if asg.assignment_status == 'Completed':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Completed assignments cannot be reassigned.')

    assignee = db.query(EmployeeModel).filter(EmployeeModel.employee_code == payload.assignedToId, EmployeeModel.is_active.is_(True)).first()
    if not assignee:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Selected assignee must be an active user.')

    new_target = _parse_ymd(payload.targetDate)
    if new_target < date.today():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Target date must be today or in the future.')

    next_ver = (asg.assignment_version or 1) + 1
    db.query(NotificationLogModel).filter(
        NotificationLogModel.innovation_id == asg.innovation_id,
        NotificationLogModel.delivery_status == 'Pending',
    ).delete()

    asg.assigned_employee_id = assignee.employee_id
    asg.assigned_by = current_user.employee_id
    asg.assigned_at = date.today()
    asg.target_completion_date = new_target
    asg.original_target_date = new_target
    asg.deadline_extended = False
    asg.assignment_version = next_ver
    asg.assignment_status = 'In Progress'
    if payload.notes.strip():
        asg.notes = payload.notes.strip()
    if asg.innovation:
        asg.innovation.status = 'In Progress'
        asg.innovation.updated_at = utcnow()

    ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
    db.add(
        NotificationLogModel(
            code=ntf_code,
            innovation_id=asg.innovation_id,
            assignment_id=asg.assignment_id,
            assignment_version=next_ver,
            recipient_id=assignee.employee_id,
            recipient_role=_role_of(assignee),
            schedule_day=1,
            notification_type='Assignment Confirmation (Reassigned · Simulated)',
            channel='WhatsApp',
            send_date=date.today().isoformat(),
            delivery_status='Sent',
            simulated=True,
        )
    )
    record_audit(db, current_user, 'ASSIGNMENT_REASSIGNED', 'Assignment', asg.code, f'Reassigned {asg.code} to {assignee.full_name}.')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/progress')
def add_progress(
    payload: ProgressCreate,
    current_user: EmployeeModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    asg = db.query(InnovationAssignmentModel).filter(InnovationAssignmentModel.code == payload.assignmentId).first()
    if not asg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Assignment not found.')
    if asg.assigned_employee_id != current_user.employee_id and _role_of(current_user) != 'Super Admin':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Only the assigned employee can update progress.')
    if asg.assignment_status == 'Completed':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='This assignment is already completed.')
    if asg.assignment_status == 'Pending Final Review':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='This assignment is already awaiting final review.')

    submitted_final = payload.status in ('Pending Final Review', 'Completed')
    if submitted_final and payload.progress < 100:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Submitting completion for final review requires 100% progress.')

    next_status = 'Pending Final Review' if submitted_final else ('Overdue' if asg.assignment_status == 'Overdue' else 'In Progress')
    prg_code = next_code(db, InnovationUpdateModel, InnovationUpdateModel.code, 'PRG')
    db.add(
        InnovationUpdateModel(
            code=prg_code,
            assignment_id=asg.assignment_id,
            innovation_id=asg.innovation_id,
            updated_by=current_user.employee_id,
            progress_percentage=payload.progress,
            status_snapshot=next_status,
            update_description=payload.comment.strip(),
            update_date=date.today(),
        )
    )
    asg.progress = payload.progress
    asg.assignment_status = next_status
    if asg.innovation:
        asg.innovation.status = next_status
        asg.innovation.updated_at = utcnow()
        if submitted_final:
            asg.innovation.completion_submitted_date = date.today().isoformat()

    if submitted_final:
        ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
        db.add(
            NotificationLogModel(
                code=ntf_code,
                innovation_id=asg.innovation_id,
                assignment_id=asg.assignment_id,
                assignment_version=asg.assignment_version or 1,
                recipient_id=asg.assigned_by,
                recipient_role='Innovation Manager',
                schedule_day=0,
                notification_type='Completion Submitted for Final Review (Simulated)',
                channel='Email',
                send_date=date.today().isoformat(),
                delivery_status='Sent',
                simulated=True,
            )
        )
    record_audit(
        db,
        current_user,
        'COMPLETION_SUBMITTED' if submitted_final else 'PROGRESS_UPDATED',
        'Progress',
        asg.code,
        f'Updated {asg.innovation.code if asg.innovation else asg.code} to {payload.progress}% ({next_status}).',
    )
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/approvals/{inn_code}/completion')
def review_completion(
    inn_code: str,
    payload: CompletionReviewRequest,
    current_user: EmployeeModel = Depends(require_roles('Tower Lead', 'Innovation Manager', 'Super Admin')),
    db: Session = Depends(get_db),
):
    inn = db.query(InnovationModel).filter(InnovationModel.code == inn_code).first()
    if not inn or inn.status != 'Pending Final Review':
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='No completion submission pending final review for this innovation.')
    asg = (
        db.query(InnovationAssignmentModel)
        .filter(
            InnovationAssignmentModel.innovation_id == inn.innovation_id,
            InnovationAssignmentModel.assignment_status == 'Pending Final Review',
        )
        .first()
    )
    if not asg:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Pending final review assignment not found.')
    if payload.action == 'rework' and len(payload.note.strip()) < 10:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Please explain the rework needed (at least 10 characters).')

    today = date.today()
    if payload.action == 'approve':
        db.query(NotificationLogModel).filter(
            NotificationLogModel.innovation_id == inn.innovation_id,
            NotificationLogModel.delivery_status == 'Pending',
        ).delete()
        inn.status = 'Completed'
        if payload.note.strip():
            inn.approval_note = payload.note.strip()
        inn.completion_approved_by_name = current_user.full_name
        inn.completion_approved_date = today.isoformat()
        inn.updated_at = utcnow()
        asg.assignment_status = 'Completed'
        asg.progress = 100

        db.add(
            ApprovalHistoryModel(
                innovation_id=inn.innovation_id,
                reviewed_by=current_user.employee_id,
                decision='Completion Approved',
                comments=payload.note.strip() or 'Approved',
            )
        )
        ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
        db.add(
            NotificationLogModel(
                code=ntf_code,
                innovation_id=inn.innovation_id,
                assignment_id=asg.assignment_id,
                assignment_version=asg.assignment_version or 1,
                recipient_id=asg.assigned_employee_id,
                recipient_role='Employee',
                schedule_day=0,
                notification_type='Final Completion Approved (Simulated)',
                channel='Email',
                send_date=today.isoformat(),
                delivery_status='Sent',
                simulated=True,
            )
        )
        record_audit(db, current_user, 'COMPLETION_APPROVED', 'Innovation', inn.code, f'Approved final completion of "{inn.title}".')
    else:
        is_late = asg.target_completion_date < today
        next_st = 'Overdue' if is_late else 'In Progress'
        inn.status = next_st
        inn.approval_note = payload.note.strip()
        inn.reviewed_by_id = current_user.employee_id
        inn.reviewed_date = today.isoformat()
        inn.updated_at = utcnow()
        asg.assignment_status = next_st
        asg.progress = 90

        prg_code = next_code(db, InnovationUpdateModel, InnovationUpdateModel.code, 'PRG')
        db.add(
            InnovationUpdateModel(
                code=prg_code,
                assignment_id=asg.assignment_id,
                innovation_id=inn.innovation_id,
                updated_by=current_user.employee_id,
                progress_percentage=90,
                status_snapshot=next_st,
                update_description=f'Rework requested by {current_user.full_name}: {payload.note.strip()}',
                update_date=today,
            )
        )
        db.add(
            ApprovalHistoryModel(
                innovation_id=inn.innovation_id,
                reviewed_by=current_user.employee_id,
                decision='Rework Required',
                comments=payload.note.strip(),
            )
        )
        ntf_code = next_code(db, NotificationLogModel, NotificationLogModel.code, 'NTF')
        db.add(
            NotificationLogModel(
                code=ntf_code,
                innovation_id=inn.innovation_id,
                assignment_id=asg.assignment_id,
                assignment_version=asg.assignment_version or 1,
                recipient_id=asg.assigned_employee_id,
                recipient_role='Employee',
                schedule_day=0,
                notification_type='Completion Rework Requested (Simulated)',
                channel='Email',
                send_date=today.isoformat(),
                delivery_status='Sent',
                simulated=True,
            )
        )
        record_audit(db, current_user, 'COMPLETION_REWORK', 'Innovation', inn.code, f'Requested rework for "{inn.title}".')

    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/assignments/{asg_code}/extension')
def request_extension(
    asg_code: str,
    payload: ExtensionRequestCreate,
    current_user: EmployeeModel = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    asg = db.query(InnovationAssignmentModel).filter(InnovationAssignmentModel.code == asg_code).first()
    if not asg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Assignment not found.')
    if asg.assigned_employee_id != current_user.employee_id and _role_of(current_user) != 'Super Admin':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Only the assigned employee can request an extension.')
    if asg.assignment_status in ('Completed', 'Pending Final Review'):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Cannot request extension for completed or pending-review work.')

    pending = (
        db.query(DeadlineExtensionRequestModel)
        .filter(
            DeadlineExtensionRequestModel.assignment_id == asg.assignment_id,
            DeadlineExtensionRequestModel.request_status == 'Pending',
        )
        .first()
    )
    if pending:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='An extension request is already pending.')

    req_date = _parse_ymd(payload.requestedTargetDate)
    if req_date <= asg.target_completion_date or req_date < date.today():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='New target date must be later than both today and the current target date.')

    db.add(
        DeadlineExtensionRequestModel(
            assignment_id=asg.assignment_id,
            requested_by=current_user.employee_id,
            current_deadline=asg.target_completion_date,
            requested_deadline=req_date,
            reason=payload.reason.strip(),
            request_status='Pending',
        )
    )
    record_audit(db, current_user, 'EXTENSION_REQUESTED', 'Assignment', asg.code, f'Requested deadline extension to {req_date}.')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/assignments/{asg_code}/extension/review')
def review_extension(
    asg_code: str,
    payload: ExtensionReviewRequest,
    current_user: EmployeeModel = Depends(require_roles('Super Admin', 'Tower Lead', 'Innovation Manager')),
    db: Session = Depends(get_db),
):
    asg = db.query(InnovationAssignmentModel).filter(InnovationAssignmentModel.code == asg_code).first()
    if not asg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Assignment not found.')
    ext = (
        db.query(DeadlineExtensionRequestModel)
        .filter(
            DeadlineExtensionRequestModel.assignment_id == asg.assignment_id,
            DeadlineExtensionRequestModel.request_status == 'Pending',
        )
        .order_by(DeadlineExtensionRequestModel.request_id.desc())
        .first()
    )
    if not ext:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='No pending extension request found.')

    ext.reviewed_by = current_user.employee_id
    ext.reviewed_at = utcnow()
    ext.review_comments = payload.comments.strip() or None

    if payload.action == 'reject':
        ext.request_status = 'Rejected'
        record_audit(db, current_user, 'EXTENSION_REJECTED', 'Assignment', asg.code, f'Rejected deadline extension for {asg.code}.')
    else:
        ext.request_status = 'Approved'
        if not asg.original_target_date:
            asg.original_target_date = asg.target_completion_date
        asg.target_completion_date = ext.requested_deadline
        asg.deadline_extended = True
        if ext.requested_deadline >= date.today() and asg.assignment_status == 'Overdue':
            asg.assignment_status = 'In Progress'
        if asg.innovation and ext.requested_deadline >= date.today() and asg.innovation.status == 'Overdue':
            asg.innovation.status = 'In Progress'
        db.query(NotificationLogModel).filter(
            NotificationLogModel.innovation_id == asg.innovation_id,
            NotificationLogModel.delivery_status == 'Pending',
        ).delete()
        record_audit(db, current_user, 'EXTENSION_APPROVED', 'Assignment', asg.code, f'Approved deadline extension to {ext.requested_deadline}.')

    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/notifications/run-scheduler')
def trigger_scheduler(
    current_user: EmployeeModel = Depends(require_roles('Super Admin', 'Innovation Manager', 'Project Manager', 'Tower Lead')),
    db: Session = Depends(get_db),
):
    res = run_reminder_engine(db, actor=current_user)
    return {**res, 'state': build_app_state(db, current_user)}


@app.post('/api/v1/users', status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    current_user: EmployeeModel = Depends(require_roles('Super Admin')),
    db: Session = Depends(get_db),
):
    dup = db.query(EmployeeModel).filter(EmployeeModel.email.ilike(payload.email.strip())).first()
    if dup:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='A user with this email already exists.')
    role = db.query(RoleModel).filter(RoleModel.role_name == payload.role).first()
    tower = db.query(TowerModel).filter(TowerModel.tower_name == payload.tower).first()
    if not role or not tower:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid role or technology tower.')

    code = next_code(db, EmployeeModel, EmployeeModel.employee_code, 'U')
    emp = EmployeeModel(
        employee_code=code,
        full_name=payload.name.strip(),
        email=payload.email.strip(),
        password_hash=hash_password(payload.password or 'Password123'),
        role_id=role.role_id,
        tower_id=tower.tower_id,
        is_active=payload.active,
        created_at=date.today(),
    )
    db.add(emp)
    db.flush()
    record_audit(db, current_user, 'USER_CREATED', 'User', code, f'Created user {emp.full_name} ({role.role_name}).')
    db.commit()
    return {'user': serialize_user(emp), 'state': build_app_state(db, current_user)}


@app.put('/api/v1/users/{user_code}')
def update_user(
    user_code: str,
    payload: UserUpdate,
    current_user: EmployeeModel = Depends(require_roles('Super Admin')),
    db: Session = Depends(get_db),
):
    target = db.query(EmployeeModel).filter(EmployeeModel.employee_code == user_code).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found.')
    if target.employee_id == current_user.employee_id and payload.active is False:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='You cannot deactivate your own active Super Admin account.')

    if payload.email is not None:
        dup = (
            db.query(EmployeeModel)
            .filter(EmployeeModel.email.ilike(payload.email.strip()), EmployeeModel.employee_id != target.employee_id)
            .first()
        )
        if dup:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='A user with this email already exists.')
        target.email = payload.email.strip()

    if payload.name is not None:
        target.full_name = payload.name.strip()
    if payload.role is not None:
        role = db.query(RoleModel).filter(RoleModel.role_name == payload.role).first()
        if not role:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid role.')
        target.role_id = role.role_id
    if payload.tower is not None:
        tower = db.query(TowerModel).filter(TowerModel.tower_name == payload.tower).first()
        if not tower:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid tower.')
        target.tower_id = tower.tower_id
    if payload.active is not None:
        target.is_active = payload.active

    target.updated_at = utcnow()
    action = 'USER_DEACTIVATED' if payload.active is False else ('USER_ACTIVATED' if payload.active is True else 'USER_UPDATED')
    record_audit(db, current_user, action, 'User', target.employee_code, f'Updated user {target.full_name}.')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/towers', status_code=status.HTTP_201_CREATED)
def add_tower(
    payload: TowerCreate,
    current_user: EmployeeModel = Depends(require_roles('Super Admin')),
    db: Session = Depends(get_db),
):
    name = payload.name.strip()
    existing = db.query(TowerModel).filter(TowerModel.tower_name.ilike(name)).first()
    if existing and existing.is_active:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='A tower with this name already exists.')
    if existing:
        existing.is_active = True
    else:
        db.add(TowerModel(tower_name=name, description=f'{name} technology tower', is_active=True))
    record_audit(db, current_user, 'TOWER_ADDED', 'Settings', name, f'Added technology tower "{name}".')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.delete('/api/v1/towers/{tower_name}')
def remove_tower(
    tower_name: str,
    current_user: EmployeeModel = Depends(require_roles('Super Admin')),
    db: Session = Depends(get_db),
):
    tower = db.query(TowerModel).filter(TowerModel.tower_name == tower_name, TowerModel.is_active.is_(True)).first()
    if not tower:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tower not found.')
    in_use = (
        db.query(InnovationModel).filter(InnovationModel.tower_id == tower.tower_id).first()
        or db.query(EmployeeModel).filter(EmployeeModel.tower_id == tower.tower_id).first()
    )
    if in_use:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Cannot remove a tower assigned to existing users or innovations.')
    tower.is_active = False
    record_audit(db, current_user, 'TOWER_REMOVED', 'Settings', tower_name, f'Removed technology tower "{tower_name}".')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.patch('/api/v1/reminder-rules/{rule_code}')
def update_reminder_rule(
    rule_code: str,
    payload: ReminderRuleUpdate,
    current_user: EmployeeModel = Depends(require_roles('Super Admin')),
    db: Session = Depends(get_db),
):
    rule = db.query(ReminderRuleModel).filter(ReminderRuleModel.code == rule_code).first()
    if not rule:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Reminder rule not found.')
    if payload.day is not None:
        rule.day_offset = payload.day
    if payload.enabled is not None:
        rule.is_active = payload.enabled
    rule.updated_at = utcnow()
    record_audit(db, current_user, 'REMINDER_RULE_UPDATED', 'Settings', rule_code, f'Updated reminder rule {rule_code}.')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.post('/api/v1/reminder-rules/reset')
def reset_reminder_rules(
    current_user: EmployeeModel = Depends(require_roles('Super Admin')),
    db: Session = Depends(get_db),
):
    db.query(ReminderRuleModel).delete()
    for code, day_off, name, channel, target in DEFAULT_REMINDER_RULES:
        db.add(ReminderRuleModel(code=code, rule_name=name, day_offset=day_off, channel=channel, recipient_type=target, is_active=True))
    db.query(ChannelConfigModel).delete()
    for ch in DEFAULT_CHANNELS:
        db.add(ChannelConfigModel(channel_name=ch, is_enabled=True))
    record_audit(db, current_user, 'REMINDER_RULES_RESET', 'Settings', 'DEFAULT', 'Reset reminder rules and channels to Day 1-16 defaults.')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.patch('/api/v1/channels/{channel_name}')
def toggle_channel(
    channel_name: str,
    current_user: EmployeeModel = Depends(require_roles('Super Admin')),
    db: Session = Depends(get_db),
):
    if channel_name not in DEFAULT_CHANNELS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Unknown notification channel.')
    ch = db.query(ChannelConfigModel).filter(ChannelConfigModel.channel_name == channel_name).first()
    if not ch:
        ch = ChannelConfigModel(channel_name=channel_name, is_enabled=False)
        db.add(ch)
    else:
        ch.is_enabled = not ch.is_enabled
    record_audit(db, current_user, 'CHANNEL_TOGGLED', 'Settings', channel_name, f'{"Enabled" if ch.is_enabled else "Disabled"} {channel_name}.')
    db.commit()
    return {'state': build_app_state(db, current_user)}


@app.get('/api/v1/audit-logs')
def get_audit_logs(
    current_user: EmployeeModel = Depends(require_roles('Super Admin', 'Innovation Manager')),
    db: Session = Depends(get_db),
):
    return [serialize_audit(l) for l in db.query(AuditLogModel).order_by(AuditLogModel.audit_id.desc()).limit(200).all()]


@app.get('/api/v1/reports/dashboard')
def get_reports_dashboard(
    current_user: EmployeeModel = Depends(require_roles('Super Admin', 'Innovation Manager', 'Management')),
    db: Session = Depends(get_db),
):
    app_state = build_app_state(db, current_user=current_user)
    innovations = app_state['innovations']
    total = len(innovations)
    completed = sum(1 for i in innovations if i['status'] == 'Completed')
    overdue = sum(1 for i in innovations if i['status'] == 'Overdue')
    return {
        'totalInnovations': total,
        'completedInnovations': completed,
        'overdueInnovations': overdue,
        'completionRate': round((completed / total) * 100) if total else 0,
    }
