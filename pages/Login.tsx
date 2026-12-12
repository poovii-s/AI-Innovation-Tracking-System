import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAlia } from '@/context/AppContext';

const DEMO_ACCOUNTS: Array<[string, string]> = [
  ['Super Admin', 'admin@alia.com'],
  ['Innovation Manager', 'manager@alia.com'],
  ['Tower Lead', 'lead@alia.com'],
  ['Employee', 'employee@alia.com'],
  ['Project Manager', 'project@alia.com'],
  ['Management', 'management@alia.com'],
];

const HOME_BY_ROLE: Record<string, string> = {
  'Super Admin': '/dashboard',
  'Innovation Manager': '/dashboard',
  'Tower Lead': '/approvals',
  Employee: '/my-tasks',
  'Project Manager': '/assignments',
  Management: '/reports',
};

export default function Login() {
  const { login, backendMode } = useAlia();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    const result = await login(email, password);
    if (!result.ok) {
      setError(result.error ?? 'Login failed.');
      return;
    }
    navigate(HOME_BY_ROLE[result.user?.role ?? 'Employee'] ?? '/dashboard');
  };

  return (
    <div className="alia-login">
      <div className="panel d-none d-md-flex">
        <div style={{ maxWidth: 480 }}>
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="brand-logo" style={{ width: 52, height: 52, borderRadius: 14 }}>
              <i className="bi bi-cpu fs-4" />
            </div>
            <div>
              <div className="fw-bold fs-4">AI ALIA</div>
              <div className="text-uppercase small opacity-75" style={{ letterSpacing: '0.15em' }}>Innovation Platform</div>
            </div>
          </div>
          <h1 className="mb-3">Innovation Tracking &amp; Automated Follow-up</h1>
          <p className="opacity-75 mb-4">
            Manage employee innovation ideas from submission to approval, assignment, progress
            tracking, automated follow-ups, overdue escalation, and management reporting.
          </p>
          <ul className="list-unstyled opacity-75 small">
            <li className="mb-2"><i className="bi bi-check2-circle me-2" />Submission to approval workflow</li>
            <li className="mb-2"><i className="bi bi-check2-circle me-2" />Assignment and progress tracking</li>
            <li className="mb-2"><i className="bi bi-check2-circle me-2" />Automated follow-up reminders and escalation</li>
            <li><i className="bi bi-check2-circle me-2" />Management dashboards and reports</li>
          </ul>
        </div>
      </div>

      <div className="form-card">
        <div className="mb-4">
          <div className="d-flex align-items-center gap-2 mb-2 d-md-none">
            <div className="brand-logo" style={{ width: 36, height: 36 }}><i className="bi bi-cpu" /></div>
            <span className="fw-bold">AI ALIA</span>
          </div>
          <h4 className="fw-bold text-dark mb-1">Welcome back</h4>
          <p className="text-secondary small mb-0">Sign in to the AI ALIA demo environment.</p>
        </div>

        <form onSubmit={doLogin} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="you@alia.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              <i className="bi bi-exclamation-triangle me-1" />{error}
            </div>
          )}
          <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold">Sign In</button>
        </form>

        <div className="mt-4 pt-3 border-top">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="fw-semibold small text-dark">Demo accounts</span>
            <span className="badge text-bg-light border">Password: Password123</span>
          </div>
          {DEMO_ACCOUNTS.map(([role, mail]) => (
            <div
              key={mail}
              className="cred-row"
              onClick={() => {
                setEmail(mail);
                setPassword('Password123');
              }}
              title="Click to fill credentials"
            >
              <span className="text-secondary">{role}</span>
              <span className="fw-medium text-dark">{mail}</span>
            </div>
          ))}
          <p className="text-secondary mt-2 mb-0" style={{ fontSize: '0.72rem' }}>
            {backendMode === 'api'
              ? 'Connected to FastAPI backend with JWT authentication and SQL database persistence.'
              : 'Demo authentication only (backend offline fallback). Never enter real production passwords.'}
          </p>
        </div>
      </div>
    </div>
  );
}
