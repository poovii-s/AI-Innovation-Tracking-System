from datetime import date, timedelta
import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture()
def client():
    with TestClient(app) as c:
        c.post('/api/v1/auth/login', json={'email': 'admin@alia.com', 'password': 'Password123'})
        login_res = c.post('/api/v1/auth/login', json={'email': 'admin@alia.com', 'password': 'Password123'})
        token = login_res.json()['access_token']
        c.post('/api/v1/demo/reset', headers={'Authorization': f'Bearer {token}'})
        yield c


def auth_headers(client: TestClient, email: str, password: str = 'Password123') -> dict[str, str]:
    res = client.post('/api/v1/auth/login', json={'email': email, 'password': password})
    assert res.status_code == 200, res.text
    return {'Authorization': f'Bearer {res.json()["access_token"]}'}


def test_all_six_role_logins_and_jwt_me(client: TestClient):
    accounts = [
        ('admin@alia.com', 'Super Admin'),
        ('manager@alia.com', 'Innovation Manager'),
        ('lead@alia.com', 'Tower Lead'),
        ('employee@alia.com', 'Employee'),
        ('project@alia.com', 'Project Manager'),
        ('management@alia.com', 'Management'),
    ]
    for email, expected_role in accounts:
        hdrs = auth_headers(client, email)
        me = client.get('/api/v1/auth/me', headers=hdrs)
        assert me.status_code == 200
        assert me.json()['user']['role'] == expected_role

    unauth = client.get('/api/v1/state')
    assert unauth.status_code == 401


def test_end_to_end_workflow_and_rbac(client: TestClient):
    emp_hdrs = auth_headers(client, 'employee@alia.com')
    lead_hdrs = auth_headers(client, 'lead@alia.com')
    mgr_hdrs = auth_headers(client, 'manager@alia.com')
    admin_hdrs = auth_headers(client, 'admin@alia.com')

    # 1. Submit innovation -> INN-013 with Priority
    sub_res = client.post(
        '/api/v1/innovations',
        headers=emp_hdrs,
        json={
            'title': 'AI Automated QA Suite',
            'description': 'An AI-powered test suite that automatically executes regression and E2E tests across environments.',
            'problemStatement': 'Manual regression testing takes days before every release and frequently misses edge cases.',
            'proposedSolution': 'Deploy an intelligent test agent integrated with CI that runs targeted suites and reports anomalies.',
            'expectedBenefits': 'Reduce QA cycle time by 50% and catch regressions earlier.',
            'tower': 'Application Development',
            'priority': 'High',
        },
    )
    assert sub_res.status_code == 201, sub_res.text
    inn_id = sub_res.json()['innovation']['id']
    assert inn_id == 'INN-013'
    assert sub_res.json()['innovation']['status'] == 'Pending Approval'
    assert sub_res.json()['innovation']['priority'] == 'High'

    # Unauthorized approval attempt by Employee -> 403
    forbid = client.post(f'/api/v1/approvals/{inn_id}', headers=emp_hdrs, json={'action': 'approve', 'note': 'Trying'})
    assert forbid.status_code == 403

    # 2. Request modifications + Resubmit + Approve
    mod_res = client.post(
        f'/api/v1/approvals/{inn_id}',
        headers=lead_hdrs,
        json={'action': 'modify', 'note': 'Please specify CI integration tools and maintenance effort.'},
    )
    assert mod_res.status_code == 200

    resub_res = client.put(
        f'/api/v1/innovations/{inn_id}/resubmit',
        headers=emp_hdrs,
        json={
            'title': 'AI Automated QA Suite with GitHub Actions',
            'description': 'An AI-powered test suite using GitHub Actions that executes regression and E2E tests automatically.',
            'problemStatement': 'Manual regression testing takes days before every release and frequently misses edge cases.',
            'proposedSolution': 'Deploy an intelligent test agent integrated with GitHub Actions CI that runs targeted suites.',
            'expectedBenefits': 'Reduce QA cycle time by 50% and catch regressions earlier.',
            'tower': 'Application Development',
            'priority': 'High',
        },
    )
    assert resub_res.status_code == 200

    app_res = client.post(
        f'/api/v1/approvals/{inn_id}',
        headers=lead_hdrs,
        json={'action': 'approve', 'note': 'Approved after CI details added.'},
    )
    assert app_res.status_code == 200

    # 3. Assign + Duplicate Guard
    target_date = (date.today() + timedelta(days=15)).isoformat()
    asg_res = client.post(
        '/api/v1/assignments',
        headers=mgr_hdrs,
        json={
            'innovationId': inn_id,
            'assignedToId': 'U-004',
            'targetDate': target_date,
            'notes': 'Start with GitHub Actions prototype.',
        },
    )
    assert asg_res.status_code == 201, asg_res.text
    asg_id = asg_res.json()['assignment']['id']
    assert asg_id == 'ASG-006'

    dup_res = client.post(
        '/api/v1/assignments',
        headers=mgr_hdrs,
        json={'innovationId': inn_id, 'assignedToId': 'U-004', 'targetDate': target_date, 'notes': 'Duplicate'},
    )
    assert dup_res.status_code == 409

    # 4. Progress Update + Completion Submit + Rework + Final Approval
    prg_res = client.post(
        '/api/v1/progress',
        headers=emp_hdrs,
        json={
            'assignmentId': asg_id,
            'innovationId': inn_id,
            'progress': 100,
            'status': 'Pending Final Review',
            'comment': 'Finished full E2E suite integration and verified reports.',
        },
    )
    assert prg_res.status_code == 200

    rework_res = client.post(
        f'/api/v1/approvals/{inn_id}/completion',
        headers=lead_hdrs,
        json={'action': 'rework', 'note': 'Please add failure alert documentation and retry logic.'},
    )
    assert rework_res.status_code == 200
    reworked_asg = next(a for a in rework_res.json()['state']['assignments'] if a['id'] == asg_id)
    assert reworked_asg['progress'] == 90
    assert reworked_asg['status'] == 'In Progress'

    resubmit_final = client.post(
        '/api/v1/progress',
        headers=emp_hdrs,
        json={
            'assignmentId': asg_id,
            'innovationId': inn_id,
            'progress': 100,
            'status': 'Pending Final Review',
            'comment': 'Added failure alert documentation and retry logic as requested.',
        },
    )
    assert resubmit_final.status_code == 200

    final_ok = client.post(
        f'/api/v1/approvals/{inn_id}/completion',
        headers=mgr_hdrs,
        json={'action': 'approve', 'note': 'Verified deliverables and approved.'},
    )
    assert final_ok.status_code == 200
    completed_inn = next(i for i in final_ok.json()['state']['innovations'] if i['id'] == inn_id)
    assert completed_inn['status'] == 'Completed'

    # 5. Scheduler & Duplicate Prevention
    run1 = client.post('/api/v1/notifications/run-scheduler', headers=mgr_hdrs)
    assert run1.status_code == 200
    run2 = client.post('/api/v1/notifications/run-scheduler', headers=mgr_hdrs)
    assert run2.status_code == 200
    assert run2.json()['generated'] == 0
    assert run2.json()['escalations'] == 0

    # 6. User CRUD + Deactivation + Login Block
    u_create = client.post(
        '/api/v1/users',
        headers=admin_hdrs,
        json={'name': 'QA Test User', 'email': 'qa.user@alia.com', 'role': 'Employee', 'tower': 'Quality Assurance', 'active': True},
    )
    assert u_create.status_code == 201
    u_code = u_create.json()['user']['id']

    u_deact = client.put(f'/api/v1/users/{u_code}', headers=admin_hdrs, json={'active': False})
    assert u_deact.status_code == 200

    blocked_login = client.post('/api/v1/auth/login', json={'email': 'qa.user@alia.com', 'password': 'Password123'})
    assert blocked_login.status_code == 403

    # 7. Audit logs & Reports
    audits = client.get('/api/v1/audit-logs', headers=admin_hdrs)
    assert audits.status_code == 200
    assert len(audits.json()) > 3

    emp_audit_forbid = client.get('/api/v1/audit-logs', headers=emp_hdrs)
    assert emp_audit_forbid.status_code == 403

    rpt = client.get('/api/v1/reports/dashboard', headers=auth_headers(client, 'management@alia.com'))
    assert rpt.status_code == 200
    assert rpt.json()['totalInnovations'] == 13
